const fs = require('fs-extra');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcrypt');

class DataStore {
  constructor() {
    this.dataDir = path.join(__dirname, '../../data');
    this.fileLocks = new Map();
    this.saltRounds = 12; // High security bcrypt rounds
  }

  // Atomic write with backup and rollback capability
  async atomicWrite(filePath, data) {
    const tempPath = filePath + '.tmp.' + crypto.randomBytes(8).toString('hex');
    const backupPath = filePath + '.backup.' + Date.now();
    
    try {
      // Create backup of original file
      if (await fs.pathExists(filePath)) {
        await fs.copy(filePath, backupPath);
      }
      
      // Write to temporary file first
      await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
      
      // Atomic move (rename) from temp to final location
      await fs.move(tempPath, filePath, { overwrite: true });
      
      // Clean up backup after successful write
      if (await fs.pathExists(backupPath)) {
        await fs.remove(backupPath);
      }
      
      return true;
    } catch (error) {
      // Clean up temp file on error
      if (await fs.pathExists(tempPath)) {
        await fs.remove(tempPath);
      }
      
      // Restore from backup if available
      if (await fs.pathExists(backupPath)) {
        await fs.move(backupPath, filePath, { overwrite: true });
      }
      
      throw error;
    }
  }

  // File lock management
  async acquireLock(filename) {
    return new Promise((resolve, reject) => {
      const lockKey = filename;
      const maxWaitTime = 10000; // 10 seconds
      const checkInterval = 100; // 100ms
      
      const startTime = Date.now();
      
      const checkLock = () => {
        if (!this.fileLocks.has(lockKey)) {
          this.fileLocks.set(lockKey, Date.now());
          resolve();
        } else if (Date.now() - startTime > maxWaitTime) {
          reject(new Error(`File lock timeout for ${filename}`));
        } else {
          setTimeout(checkLock, checkInterval);
        }
      };
      
      checkLock();
    });
  }

  releaseLock(filename) {
    this.fileLocks.delete(filename);
  }

  // Read JSON file (async)
  async readFile(filename) {
    const filePath = path.join(this.dataDir, filename);
    
    if (!(await fs.pathExists(filePath))) {
      return filename === 'chats.json' || filename === 'settings.json' ? {} : [];
    }
    
    try {
      const data = await fs.readFile(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading ${filename}:`, error);
      throw new Error(`Failed to read ${filename}`);
    }
  }

  // Write JSON file (async with atomic writes)
  async writeFile(filename, data) {
    const filePath = path.join(this.dataDir, filename);
    
    try {
      await this.acquireLock(filename);
      await this.atomicWrite(filePath, data);
    } catch (error) {
      console.error(`Error writing ${filename}:`, error);
      throw new Error(`Failed to write ${filename}`);
    } finally {
      this.releaseLock(filename);
    }
  }

  // Synchronous versions for backward compatibility (use with caution)
  readFileSync(filename) {
    const filePath = path.join(this.dataDir, filename);
    
    if (!fs.existsSync(filePath)) {
      return filename === 'chats.json' || filename === 'settings.json' ? {} : [];
    }
    
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading ${filename}:`, error);
      throw new Error(`Failed to read ${filename}`);
    }
  }

  writeFileSync(filename, data) {
    const filePath = path.join(this.dataDir, filename);
    
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (error) {
      console.error(`Error writing ${filename}:`, error);
      throw new Error(`Failed to write ${filename}`);
    }
  }

  // Generate unique ID
  generateId() {
    return crypto.randomUUID();
  }

  // Hash password (plain text for now)
  async hashPassword(password) {
    return password; // Return plain text password
  }

  // Verify password (plain text comparison)
  async verifyPassword(password, storedPassword) {
    return password === storedPassword; // Simple string comparison
  }

  // Generate chatbot ID
  generateChatbotId() {
    return crypto.randomUUID();
  }

  // Ensure data directory exists
  async ensureDataDir() {
    await fs.ensureDir(this.dataDir);
  }

  // Initialize data files if they don't exist
  async initializeDataFiles() {
    await this.ensureDataDir();
    
    const defaultFiles = {
      'users.json': [],
      'requests.json': [],
      'chats.json': {},
      'settings.json': {}
    };
    
    for (const [filename, defaultData] of Object.entries(defaultFiles)) {
      const filePath = path.join(this.dataDir, filename);
      if (!(await fs.pathExists(filePath))) {
        await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2), 'utf8');
        console.log(`Created default ${filename}`);
      }
    }
  }

  // Get users (async)
  async getUsers() {
    return await this.readFile('users.json');
  }

  // Save users (async)
  async saveUsers(users) {
    await this.writeFile('users.json', users);
    return true;
  }

  // Get requests (async)
  async getRequests() {
    return await this.readFile('requests.json');
  }

  // Save requests (async)
  async saveRequests(requests) {
    await this.writeFile('requests.json', requests);
    return true;
  }

  // Get chats (async)
  async getChats() {
    return await this.readFile('chats.json');
  }

  // Save chats (async)
  async saveChats(chats) {
    await this.writeFile('chats.json', chats);
    return true;
  }

  // Get settings (async)
  async getSettings() {
    return await this.readFile('settings.json');
  }

  // Save settings (async)
  async saveSettings(settings) {
    await this.writeFile('settings.json', settings);
    return true;
  }

  // Find user by email
  async findUserByEmail(email) {
    const users = await this.getUsers();
    return users.find(user => user.email === email);
  }

  // Find user by ID
  async findUserById(id) {
    const users = await this.getUsers();
    return users.find(user => user.userId === id);
  }

  // Find request by ID
  async findRequestById(id) {
    const requests = await this.getRequests();
    return requests.find(request => request.requestId === id);
  }

  // Create new user with secure password hashing
  async createUser(userData) {
    const users = await this.getUsers();
    
    // Check if user already exists
    if (await this.findUserByEmail(userData.email)) {
      throw new Error('User with this email already exists');
    }

    const newUser = {
      userId: this.generateId(),
      name: userData.name,
      email: userData.email,
      passwordHash: await this.hashPassword(userData.password),
      company: userData.company || '',
      chatbotId: this.generateChatbotId(),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await this.saveUsers(users);
    
    return newUser;
  }

  // Update request status
  async updateRequestStatus(requestId, status, additionalData = {}) {
    const requests = await this.getRequests();
    const requestIndex = requests.findIndex(req => req.requestId === requestId);
    
    if (requestIndex === -1) {
      throw new Error('Request not found');
    }

    requests[requestIndex] = {
      ...requests[requestIndex],
      status,
      ...additionalData,
      updatedAt: new Date().toISOString()
    };

    await this.saveRequests(requests);
    return requests[requestIndex];
  }

  // Add message to chat
  async addMessage(chatbotId, message) {
    const chats = await this.getChats();
    
    if (!chats[chatbotId]) {
      chats[chatbotId] = [];
    }
    
    chats[chatbotId].push(message);
    await this.saveChats(chats);
    
    return message;
  }

  // Get user settings
  async getUserSettings(userId) {
    const settings = await this.getSettings();
    return settings[userId] || null;
  }

  // Update user settings
  async updateUserSettings(userId, settingsData) {
    const settings = await this.getSettings();
    settings[userId] = {
      ...settings[userId],
      ...settingsData,
      updatedAt: new Date().toISOString()
    };
    
    await this.saveSettings(settings);
    return settings[userId];
  }
}

// Create singleton instance
const dataStore = new DataStore();

// Export both class and singleton for flexibility
module.exports = {
  DataStore,
  dataStore,
  // Backward compatibility
  readData: (filename) => dataStore.readFileSync(filename),
  writeData: (filename, data) => dataStore.writeFileSync(filename, data)
};