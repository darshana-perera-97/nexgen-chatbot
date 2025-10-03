#!/usr/bin/env node

const { dataStore } = require('./dataStore');

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {};
  
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--email' && i + 1 < args.length) {
      options.email = args[i + 1];
      i++; // Skip next argument as it's the email value
    } else if (args[i] === '--password' && i + 1 < args.length) {
      options.password = args[i + 1];
      i++; // Skip next argument as it's the password value
    } else if (args[i] === '--name' && i + 1 < args.length) {
      options.name = args[i + 1];
      i++; // Skip next argument as it's the name value
    } else if (args[i] === '--company' && i + 1 < args.length) {
      options.company = args[i + 1];
      i++; // Skip next argument as it's the company value
    }
  }
  
  return options;
}

// Validate arguments
function validateArgs(options) {
  if (!options.email) {
    console.error('Error: Email is required');
    console.log('Usage: node createUser.js --email <email> --password <password> --name <name> [--company <company>]');
    process.exit(1);
  }
  
  if (!options.password) {
    console.error('Error: Password is required');
    console.log('Usage: node createUser.js --email <email> --password <password> --name <name> [--company <company>]');
    process.exit(1);
  }
  
  if (!options.name) {
    console.error('Error: Name is required');
    console.log('Usage: node createUser.js --email <email> --password <password> --name <name> [--company <company>]');
    process.exit(1);
  }
  
  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(options.email)) {
    console.error('Error: Invalid email format');
    process.exit(1);
  }
  
  // Validate password strength
  if (options.password.length < 8) {
    console.error('Error: Password must be at least 8 characters long');
    process.exit(1);
  }
  
  if (!/(?=.*[a-z])/.test(options.password)) {
    console.error('Error: Password must contain at least one lowercase letter');
    process.exit(1);
  }
  
  if (!/(?=.*[A-Z])/.test(options.password)) {
    console.error('Error: Password must contain at least one uppercase letter');
    process.exit(1);
  }
  
  if (!/(?=.*\d)/.test(options.password)) {
    console.error('Error: Password must contain at least one number');
    process.exit(1);
  }
}

// Main function
async function main() {
  try {
    const options = parseArgs();
    validateArgs(options);
    
    // Check if user already exists
    const existingUser = await dataStore.findUserByEmail(options.email);
    if (existingUser) {
      console.error(`Error: User with email "${options.email}" already exists`);
      console.log(`Existing user ID: ${existingUser.userId}`);
      process.exit(1);
    }
    
    console.log('Creating new user...');
    console.log(`Name: ${options.name}`);
    console.log(`Email: ${options.email}`);
    console.log(`Company: ${options.company || 'Not specified'}`);
    
    // Create user data
    const userData = {
      name: options.name,
      email: options.email,
      password: options.password,
      company: options.company || ''
    };
    
    // Create the user
    const newUser = await dataStore.createUser(userData);
    
    console.log('\n✅ User created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`User ID:        ${newUser.userId}`);
    console.log(`Name:           ${newUser.name}`);
    console.log(`Email:          ${newUser.email}`);
    console.log(`Company:        ${newUser.company}`);
    console.log(`Chatbot ID:     ${newUser.chatbotId}`);
    console.log(`Created At:     ${newUser.createdAt}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    console.log('\n🎉 User creation completed successfully!');
    console.log('The user can now log in to the system.');
    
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
