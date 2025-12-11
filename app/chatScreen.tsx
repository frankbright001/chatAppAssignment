import React, { useState, useEffect, useCallback } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { GiftedChat, IMessage } from 'react-native-gifted-chat';
import { initDB, fetchMessages, saveMessage } from '@/storage/dataStore';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// Define the structure for the current user 
const USER = {
  _id: '1',
  name: 'Me',
};

// Define the 'other' user for simulation 
const OTHER_USER = {
  _id: '2',
  name: 'John',
};

export default function App() {
  const [messages, setMessages] = useState<IMessage[]>([]);
  const [dbInitialized, setDbInitialized] = useState(false);

  // Function to simulate and save an incoming message
  // *** Note: This function is now marked 'async' ***
  const handleBotReply = useCallback(async (userText: string) => { 
    const botMessage: IMessage = {
      _id: String(Math.round(Math.random() * 1000000)),
      text: `John: You said "${userText}"`,
      createdAt: new Date(),
      user: OTHER_USER,
    };
    
    // 1. Update UI
    setMessages(previousMessages => GiftedChat.append(previousMessages, [botMessage]));

    // 2. Save incoming message to SQLite
    try {
      // *** Note: Await is necessary here due to db.ts changes ***
      await saveMessage(botMessage); 
    } catch (e) {
      console.error('Error saving bot message to database:', e);
    }
  }, []);

  // 1. Initialize DB and Load History on App Mount
  useEffect(() => {
    const setupDB = async () => {
      try {
        await initDB();
        const storedMessages = await fetchMessages();
        setMessages(storedMessages);
        setDbInitialized(true);
      } catch (e) {
        console.error('Failed to set up or load database:', e);
      }
    };
    setupDB();
  }, [handleBotReply]); // Added handleBotReply to dependency array for correctness

  // 2. Handle Sending New Messages
  const onSend = useCallback(async (newMessages: IMessage[] = []) => {
    // 1. Optimistically update the UI
    setMessages(previousMessages => GiftedChat.append(previousMessages, newMessages));

    // 2. Save the message to SQLite
    try {
      await saveMessage(newMessages[0]);
    } catch (e) {
      console.error('Error saving message to database:', e);
    }

    // 3. (Optional) Simulate a Bot Reply after a small delay
    if (newMessages[0].user._id === USER._id) {
      setTimeout(() => {
        handleBotReply(newMessages[0].text);
      }, 1500);
    }

  }, [handleBotReply]); // Added handleBotReply to dependency array for correctness


  if (!dbInitialized) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <SafeAreaProvider style={styles.container}>
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <KeyboardAvoidingView 
          style={styles.container} 
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={0} // Adjust offset if needed for status bar/header
        >
            
            <GiftedChat
                messages={messages}
                onSend={onSend}
                user={USER}
            />

        </KeyboardAvoidingView>
        </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',

  }
});