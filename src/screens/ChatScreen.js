import { View , Text } from "react-native";
import { GiftedChat , Bubble, InputToolbar, Send} from "react-native-gifted-chat";
import { useState , useEffect , useCallback } from "react";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from "../firebase/config";
import { Ionicons } from '@expo/vector-icons'
function ChatScreen( { route } ){

    const {
        currentUserId,
        currentUserName,
        otherUserId,
        otherUserName,
    } = route.params;

   const [ messages , setMessages ] = useState([])

   const chatId =
    currentUserId < otherUserId
      ? `${currentUserId}_${otherUserId}`
      : `${otherUserId}_${currentUserId}`;

       useEffect(() => {
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, snapshot => {
      const loadedMessages = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          _id: doc.id,
          text: data.text,
          createdAt: data.createdAt
            ? data.createdAt.toDate()
            : new Date(),
          user: data.user,
        };
      });

      setMessages(loadedMessages);
    });

    return unsubscribe;
  }, [chatId]);

  const onSend = useCallback(async (newMessages = []) => {
    const msg = newMessages[0];

    await addDoc(collection(db, 'chats', chatId, 'messages'), {
      text: msg.text,
      createdAt: serverTimestamp(),
      user: {
        _id: currentUserId,
        name: currentUserName,
      },
    });
  }, [chatId, currentUserId, currentUserName]);


    return(
        <View  style = {{flex : 1 , backgroundColor: '#0f172a',}}>
            <GiftedChat
      messages={messages}
      onSend={msgs => onSend(msgs)}
      user={{ _id: currentUserId }}
      placeholder={`Message ${otherUserName}...`}
      alwaysShowSend
      scrollToBottom

      /* 🔹 Message bubble styles */
      renderBubble={props => (
        <Bubble
          {...props}
          wrapperStyle={{
            right: {
              backgroundColor: '#0f172a',
              padding: 6,
              borderRadius: 12,
              marginVertical: 2,
            },
            left: {
              backgroundColor: '#e5e7eb',
              padding: 6,
              borderRadius: 12,
              marginVertical: 2,
            },
          }}
          textStyle={{
            right: { color: '#fff', fontSize: 15 },
            left: { color: '#111', fontSize: 15 },
          }}
        />
      )}

      /* 🔹 Input toolbar styling */
      renderInputToolbar={props => (
        <InputToolbar
          {...props}
          containerStyle={{
            backgroundColor: '#ffffff',
            borderTopWidth: 0,
            paddingVertical: 6,
            paddingHorizontal: 6,
            elevation: 8,
          }}
        />
      )}

      /* 🔹 Send button styling */
      renderSend={props => (
        <Send {...props}>
          <View
            style={{
              backgroundColor: '#0f172a',
              borderRadius: 20,
              padding: 10,
              marginRight: 6,
              marginBottom: 4,
            }}>
            <Ionicons name="send" size={18} color="#fff" />
          </View>
        </Send>
      )}

      /* 🔹 Chat background */
      listViewProps={{
        style: { backgroundColor: '#f1f5f9' },
        contentContainerStyle: { paddingBottom: 10 },
      }}
    />
        </View>
    )
}

export default ChatScreen