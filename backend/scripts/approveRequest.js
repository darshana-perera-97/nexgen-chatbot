#!/usr/bin/env node

const DataStore = require('./dataStore');

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--password' && i + 1 < args.length) {
      options.password = args[i + 1];
      i++; // Skip next argument as it's the password value
    } else if (!options.requestId) {
      options.requestId = args[i];
    }
  }
  
  return options;
}

// Validate arguments
function validateArgs(options) {
  if (!options.requestId) {
    console.error('Error: Request ID is required');
    console.log('Usage: node approveRequest.js <requestId> --password <plainPassword>');
    process.exit(1);
  }
  
  if (!options.password) {
    console.error('Error: Password is required');
    console.log('Usage: node approveRequest.js <requestId> --password <plainPassword>');
    process.exit(1);
  }
  
  if (options.password.length < 6) {
    console.error('Error: Password must be at least 6 characters long');
    process.exit(1);
  }
}

// Main function
async function main() {
  try {
    const options = parseArgs();
    validateArgs(options);
    
    const dataStore = new DataStore();
    
    // Find the request
    const request = dataStore.findRequestById(options.requestId);
    if (!request) {
      console.error(`Error: Request with ID "${options.requestId}" not found`);
      process.exit(1);
    }
    
    // Check if request is already approved
    if (request.status === 'approved') {
      console.log(`Request ${options.requestId} is already approved`);
      process.exit(0);
    }
    
    // Check if request is rejected
    if (request.status === 'rejected') {
      console.error(`Error: Request ${options.requestId} has been rejected and cannot be approved`);
      process.exit(1);
    }
    
    console.log(`Approving request: ${request.subject}`);
    console.log(`User: ${request.userName} (${request.userEmail})`);
    
    // Create new user
    const userData = {
      name: request.userName,
      email: request.userEmail,
      password: options.password,
      role: 'user'
    };
    
    const newUser = dataStore.createUser(userData);
    console.log(`✅ User created successfully:`);
    console.log(`   ID: ${newUser.id}`);
    console.log(`   Name: ${newUser.name}`);
    console.log(`   Email: ${newUser.email}`);
    console.log(`   Chatbot ID: ${newUser.chatbotId}`);
    
    // Update request status
    const updatedRequest = dataStore.updateRequestStatus(options.requestId, 'approved', {
      assignedTo: 'admin_script',
      approvedAt: new Date().toISOString(),
      userId: newUser.id,
      chatbotId: newUser.chatbotId
    });
    
    console.log(`✅ Request approved successfully`);
    console.log(`   Request ID: ${updatedRequest.id}`);
    console.log(`   Status: ${updatedRequest.status}`);
    console.log(`   Approved At: ${updatedRequest.approvedAt}`);
    
    console.log('\n🎉 Request approval completed successfully!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { main, parseArgs, validateArgs };
