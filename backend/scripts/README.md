# Admin Utility Scripts

This directory contains command-line utility scripts for managing the NexGen Chatbot system. These scripts provide administrative functions for user management and request approval.

## Prerequisites

- Node.js >= 18
- Access to the project's data directory (`../data/`)

## Available Scripts

### 1. createUser.js

Creates a new user account in the system.

**Usage:**
```bash
node createUser.js --email <email> --password <password> --name <name> [--role <role>]
```

**Parameters:**
- `--email` (required): User's email address
- `--password` (required): User's password (minimum 6 characters)
- `--name` (required): User's full name
- `--role` (optional): User role (`user` or `admin`, defaults to `user`)

**Examples:**
```bash
# Create a regular user
node createUser.js --email john.doe@example.com --password mypassword123 --name "John Doe"

# Create an admin user
node createUser.js --email admin@example.com --password adminpass123 --name "Admin User" --role admin

# Create user with spaces in name
node createUser.js --email jane.smith@company.com --password securepass456 --name "Jane Smith"
```

**Output:**
```
Creating new user...
Name: John Doe
Email: john.doe@example.com
Role: user

✅ User created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
User ID:        123e4567-e89b-12d3-a456-426614174000
Name:           John Doe
Email:          john.doe@example.com
Role:           user
Status:         active
Chatbot ID:     bot_a1b2c3d4e5f6g7h8
Created At:     2024-01-20T10:30:00.000Z
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎉 User creation completed successfully!
The user can now log in to the system.
```

### 2. approveRequest.js

Approves a pending chat request and creates a corresponding user account.

**Usage:**
```bash
node approveRequest.js <requestId> --password <plainPassword>
```

**Parameters:**
- `requestId` (required): The ID of the request to approve
- `--password` (required): Password for the new user account (minimum 6 characters)

**Examples:**
```bash
# Approve a request with ID "req_1"
node approveRequest.js req_1 --password newuserpass123

# Approve a request with ID "req_abc123"
node approveRequest.js req_abc123 --password securepassword456
```

**Output:**
```
Approving request: Account Login Issue
User: John Doe (john@example.com)
✅ User created successfully:
   ID: 123e4567-e89b-12d3-a456-426614174000
   Name: John Doe
   Email: john@example.com
   Chatbot ID: bot_a1b2c3d4e5f6g7h8
✅ Request approved successfully
   Request ID: req_1
   Status: approved
   Approved At: 2024-01-20T10:30:00.000Z

🎉 Request approval completed successfully!
```

## Error Handling

Both scripts include comprehensive error handling:

- **Validation Errors**: Invalid email format, password too short, missing required fields
- **Duplicate Errors**: Attempting to create a user with an existing email
- **Not Found Errors**: Request ID doesn't exist
- **Status Errors**: Request already approved/rejected
- **File System Errors**: Issues reading/writing data files

## Data Files

The scripts work with the following JSON data files in the `../data/` directory:

- `users.json`: User accounts and profiles
- `requests.json`: Chat requests and their status
- `chats.json`: Chat conversations
- `settings.json`: Application settings

## Security Notes

- Passwords are automatically hashed using SHA-256 before storage
- User IDs and Chatbot IDs are generated using cryptographically secure methods
- All timestamps are in ISO 8601 format
- Scripts validate input data before processing

## Troubleshooting

### Common Issues

1. **"Request not found"**
   - Verify the request ID exists in `data/requests.json`
   - Check for typos in the request ID

2. **"User already exists"**
   - The email address is already registered
   - Use a different email or check existing users

3. **"Invalid email format"**
   - Ensure email follows standard format: `user@domain.com`
   - Check for typos in the email address

4. **"Password too short"**
   - Password must be at least 6 characters long
   - Use a stronger password

5. **"File system errors"**
   - Ensure the `data/` directory exists and is writable
   - Check file permissions

### Getting Help

For additional help or to report issues:

1. Check the error message for specific details
2. Verify your command syntax matches the examples
3. Ensure all required parameters are provided
4. Check that the data files exist and are accessible

## Integration with API

These scripts work alongside the REST API endpoints:

- `POST /api/users` - Creates users (same as `createUser.js`)
- `POST /api/requests` - Creates requests
- `PUT /api/requests/:id` - Updates request status (same as `approveRequest.js`)

The scripts provide a command-line interface for the same functionality available through the web API.
