import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { useEffect, useState } from 'react'
import { View, ActivityIndicator, Pressable } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

import { auth } from '../firebase/config'

import LoginScreen from '../screens/LoginScreen'
import RegisterScreen from '../screens/RegisterScreen'
import ContactsListScreen from '../screens/ContactsListScreen'
import ChatScreen from '../screens/ChatScreen'

const Stack = createNativeStackNavigator()

function AppNavigator() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, userAuth => {
      setUser(userAuth)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const handleLogout = async () => {
    await signOut(auth)
  }

  if (loading) {
    return (
      <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
        <ActivityIndicator size="large" color="#0f172a" />
      </View>
    )
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0f172a' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="contactList"
              component={ContactsListScreen}
              options={{
                title: 'Contacts',
                headerRight: () => (
                  <Pressable onPress={handleLogout} style={{ marginRight: 10 }}>
                    <Ionicons name="log-out-outline" size={24} color="#fff" />
                  </Pressable>
                ),
              }}
            />

            <Stack.Screen
              name="Chat"
              component={ChatScreen}
              options={({ route }) => ({
                title: route.params?.otherUserName || 'Chat',
              })}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="login" component={LoginScreen} options={{ title: 'Login' }} />
            <Stack.Screen name="register" component={RegisterScreen} options={{ title: 'Register' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default AppNavigator