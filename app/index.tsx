import AppStyles from '@/constants/AppStyles';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';


const Login = () => {
    const [username, setUsername] = useState('');

  return (
    <SafeAreaView style={AppStyles.container}>
        
            <Text style={AppStyles.headingText}>Please enter your details here.</Text>
          <View>
            <Text style={AppStyles.regularText}>Username:</Text>
            <TextInput 
                style={AppStyles.textInput}
                placeholder='Enter your username'
                value={username}
                keyboardType={"default"}
                onChangeText={setUsername}
            />
            </View>
            <View>
            <Text style={AppStyles.regularText}>Passcode:</Text>
            <TextInput
                style={AppStyles.textInput}
                placeholder='Enter your passcode' 
                keyboardType="numeric"
                secureTextEntry={true}
                maxLength={8}
            />
            </View>
            <Pressable style={AppStyles.pressable} 
              onPress={() => router.push('/chatScreen')}
            >
            <Text style={AppStyles.buttonText}>Login</Text>
            </Pressable>
        
    </SafeAreaView>
  )
}

export default Login