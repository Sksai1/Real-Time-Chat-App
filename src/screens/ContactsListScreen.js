import React, { useEffect, useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { auth, db } from '../firebase/config'

export default function ContactsListScreen({ navigation }) {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')

  const currentUser = auth.currentUser

  useEffect(() => {
    fetchUsers()
  }, [])

  async function fetchUsers() {
    const snapshot = await getDocs(collection(db, 'users'))
    const usersList = []

    for (const docSnap of snapshot.docs) {
      if (docSnap.id !== currentUser.uid) {
        const userData = docSnap.data()
        const lastMsg = await getLastMessage(docSnap.id)

        usersList.push({
          id: docSnap.id,
          ...userData,
          lastMessage: lastMsg,
        })
      }
    }

    setUsers(usersList)
  }

  // 🔥 Fetch last message
  async function getLastMessage(otherUserId) {
    const chatId =
      currentUser.uid < otherUserId
        ? `${currentUser.uid}_${otherUserId}`
        : `${otherUserId}_${currentUser.uid}`

    try {
      const q = query(
        collection(db, 'chats', chatId, 'messages'),
        orderBy('createdAt', 'desc'),
        limit(1)
      )

      const snapshot = await getDocs(q)

      if (!snapshot.empty) {
        return snapshot.docs[0].data().text
      }

      return 'Start a conversation'
    } catch (err) {
      return 'Start a conversation'
    }
  }

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase())
  )

  function openChat(user) {
    navigation.navigate('Chat', {
      currentUserId: currentUser.uid,
      currentUserName: currentUser.email,
      otherUserId: user.id,
      otherUserName: user.name,
    })
  }

  return (
    <View style={styles.container}>
      {/* 🔍 Search */}
      <TextInput
        placeholder="Search contacts..."
        placeholderTextColor="#94a3b8"
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      {/* 👥 Contacts */}
      <FlatList
        data={filteredUsers}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.contactItem}
            onPress={() => openChat(item)}
          >
            <Image
              source={{
                uri:
                  item.photoURL ||
                  'https://i.pravatar.cc/150?img=12',
              }}
              style={styles.avatar}
            />

            <View style={styles.textContainer}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.message} numberOfLines={1}>
                {item.lastMessage}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  search: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    color: '#fff',
    marginBottom: 12,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomColor: '#1e293b',
    borderBottomWidth: 1,
  },
  avatar: {
    width: 55,
    height: 55,
    borderRadius: 30,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  message: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 3,
  },
})