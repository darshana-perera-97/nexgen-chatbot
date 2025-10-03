#!/usr/bin/env node

/**
 * Admin User Creation Script
 * 
 * This script creates the first admin user for the NexGen Chatbot system.
 * Run this script to set up the initial admin account.
 * 
 * Usage: node createAdminUser.js
 */

const { dataStore } = require('./dataStore');
const readline = require('readline');

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Helper function to ask questions
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// Helper function to ask for password (hidden input)
function askPassword(question) {
  return new Promise((resolve) => {
    process.stdout.write(question);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.setEncoding('utf8');
    
    let password = '';
    process.stdin.on('data', function(char) {
      char = char + '';
      switch (char) {
        case '\n':
        case '\r':
        case '\u0004':
          process.stdin.setRawMode(false);
          process.stdin.pause();
          process.stdout.write('\n');
          resolve(password);
          break;
        case '\u0003':
          process.exit();
          break;
        case '\u007f': // backspace
          if (password.length > 0) {
            password = password.slice(0, -1);
            process.stdout.write('\b \b');
          }
          break;
        default:
          password += char;
          process.stdout.write('*');
          break;
      }
    });
  });
}

// Validate email format
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Validate password strength
function validatePassword(password) {
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/(?=.*[a-z])/.test(password)) {
    return 'Password must contain at least one lowercase letter';
  }
  if (!/(?=.*[A-Z])/.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  if (!/(?=.*\d)/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
}

async function createAdminUser() {
  console.log('\n🚀 NexGen Chatbot - Admin User Creation\n');
  console.log('This script will create the first admin user for your system.\n');

  try {
    // Check if any users already exist
    const existingUsers = await dataStore.getUsers();
    if (existingUsers.length > 0) {
      console.log('⚠️  Users already exist in the system.');
      const continueAnyway = await askQuestion('Do you want to create another admin user? (y/N): ');
      if (continueAnyway.toLowerCase() !== 'y' && continueAnyway.toLowerCase() !== 'yes') {
        console.log('❌ Admin user creation cancelled.');
        rl.close();
        return;
      }
    }

    // Get user information
    let name, email, company, password, confirmPassword;

    // Name
    while (!name) {
      name = await askQuestion('Enter admin name: ');
      if (!name) {
        console.log('❌ Name is required.');
      }
    }

    // Email
    while (!email || !validateEmail(email)) {
      email = await askQuestion('Enter admin email: ');
      if (!email) {
        console.log('❌ Email is required.');
      } else if (!validateEmail(email)) {
        console.log('❌ Please enter a valid email address.');
      }
    }

    // Check if email already exists
    const existingUser = await dataStore.findUserByEmail(email);
    if (existingUser) {
      console.log('❌ A user with this email already exists.');
      rl.close();
      return;
    }

    // Company
    while (!company) {
      company = await askQuestion('Enter company name: ');
      if (!company) {
        console.log('❌ Company name is required.');
      }
    }

    // Password
    while (!password) {
      password = await askPassword('Enter admin password: ');
      if (!password) {
        console.log('❌ Password is required.');
      } else {
        const passwordError = validatePassword(password);
        if (passwordError) {
          console.log(`❌ ${passwordError}`);
          password = '';
        }
      }
    }

    // Confirm password
    while (!confirmPassword || confirmPassword !== password) {
      confirmPassword = await askPassword('Confirm admin password: ');
      if (confirmPassword !== password) {
        console.log('❌ Passwords do not match.');
        confirmPassword = '';
      }
    }

    console.log('\n📝 Creating admin user...');

    // Create the admin user
    const adminUser = await dataStore.createUser({
      name,
      email,
      password,
      company
    });

    console.log('\n✅ Admin user created successfully!');
    console.log('\n📋 User Details:');
    console.log(`   Name: ${adminUser.name}`);
    console.log(`   Email: ${adminUser.email}`);
    console.log(`   Company: ${adminUser.company}`);
    console.log(`   User ID: ${adminUser.userId}`);
    console.log(`   Chatbot ID: ${adminUser.chatbotId}`);
    console.log(`   Created: ${adminUser.createdAt}`);

    console.log('\n🔐 You can now log in to the dashboard using these credentials.');
    console.log('🌐 Start the backend server and dashboard frontend to access the system.');

  } catch (error) {
    console.error('\n❌ Error creating admin user:', error.message);
  } finally {
    rl.close();
  }
}

// Handle script termination
process.on('SIGINT', () => {
  console.log('\n\n❌ Admin user creation cancelled.');
  rl.close();
  process.exit(0);
});

// Run the script
if (require.main === module) {
  createAdminUser().catch(console.error);
}

module.exports = { createAdminUser };
