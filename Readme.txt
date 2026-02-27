npm install @react-navigation/native


npm install @react-navigation/stack


npm install @react-navigation/native-stack



npm install firebase

npm install react-native-gifted-chat


npx expo install @expo/vector-icons

In this line:

const userCredentials = await signInWithEmailAndPassword(
  auth,
  email.trim(),
  password
);

✅ What is auth?

auth is your Firebase Authentication instance.

It represents the authentication service connected to your specific Firebase app/project.

🔹 Why do we send auth?

signInWithEmailAndPassword() needs to know:

“Which Firebase project’s authentication system should I use?”

That’s what auth tells it.

Without auth, Firebase wouldn’t know:

Which project

Which users database

Which configuration

to use.



When you call:

const userCredentials = await signInWithEmailAndPassword(
  auth,
  email,
  password
);

Firebase returns a UserCredential object.

That object looks something like this:

{
  user: { ... },           // The logged-in user object
  providerId: "password",
  operationType: "signIn"
}

🔹 What does this line do?
const user = userCredentials.user;


It extracts the actual logged-in user object from the userCredentials response.

You're basically saying:

“From the full response, just give me the user.”

🔹 What is inside user?

The user object contains important information like:

user.uid            // Unique user ID
user.email          // User email
user.displayName    // Name (if set)
user.emailVerified  // true/false
user.photoURL       // Profile picture


npx expo install expo-image-picker