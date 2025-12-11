import * as SQLite from 'expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite'; // Import the suggested function
import { IMessage } from 'react-native-gifted-chat';

// 1. Open the database using the synchronous method
const db = openDatabaseSync('chats.db'); 
// This creates the database file synchronously, but we will use async methods for transactions below.

// Define a type for a message as it is stored in the DB
export interface DBSchema {
  id: string; 
  text: string;
  createdAt: number; 
  userId: string;
  userName: string;
}

/**
 * Initializes the database, creating the messages table if it doesn't exist.
 */
export const initDB = (): Promise<void> => {
  const sql = `
    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      text TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL
    );
  `;
  
  // Use execAsync to run the command and return a Promise
  return new Promise((resolve, reject) => {
    db.execAsync(sql) // execAsync expects only the SQL string as argument
      .then(() => {
        console.log('Database initialized successfully (using execAsync).');
        resolve();
      })
      .catch((error) => {
        console.error('DB initialization failed:', error);
        reject(error);
      });
  });
};

/**
 * Fetches all messages from the database, ordered by creation date (newest last for correct display).
 */
export const fetchMessages = (): Promise<IMessage[]> => {
  return new Promise(async (resolve, reject) => {
    try {
      const rows = await db.getAllAsync<DBSchema>('SELECT * FROM messages ORDER BY createdAt DESC;');
      
      // Convert DB rows to IMessage format for GiftedChat
      const messages: IMessage[] = rows.map((row: DBSchema) => ({
        _id: row.id,
        text: row.text,
        createdAt: new Date(row.createdAt), // Convert timestamp back to Date object
        user: {
          _id: row.userId,
          name: row.userName,
        },
      }));
      resolve(messages);
    } catch (error) {
      console.error('Fetch messages failed:', error);
      reject(error);
    }
  });
};

/**
 * Saves a new message to the database.
 */
export const saveMessage = (message: IMessage): Promise<void> => {
  return new Promise(async (resolve, reject) => {
    const msgToSave = message;

    try {
      const createdAt = typeof msgToSave.createdAt === 'number'
        ? msgToSave.createdAt
        : msgToSave.createdAt.getTime();

      await db.runAsync(
        'INSERT INTO messages (id, text, createdAt, userId, userName) VALUES (?, ?, ?, ?, ?);',
        [
          String(msgToSave._id),
          msgToSave.text,
          createdAt, // Store as Unix timestamp (number)
          String(msgToSave.user._id),
          msgToSave.user.name || '',
        ]
      );
      resolve();
    } catch (error) {
      console.error('Save message failed:', error);
      reject(error);
    }
  });
};