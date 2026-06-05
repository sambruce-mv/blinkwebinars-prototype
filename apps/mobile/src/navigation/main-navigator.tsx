import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/home-screen';
import { PostListScreen } from '../screens/post-list-screen';
import { PostDetailScreen } from '../screens/post-detail-screen';
import { CreatePostScreen } from '../screens/create-post-screen';
import { SearchScreen } from '../screens/search-screen';

export type MainStackParamList = {
  Home: undefined;
  PostList: undefined;
  PostDetail: { id: string };
  CreatePost: undefined;
  Search: undefined;
};

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Mindvalley AI' }} />
      <Stack.Screen name="PostList" component={PostListScreen} options={{ title: 'Posts' }} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} options={{ title: 'Post' }} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} options={{ title: 'New Post' }} />
      <Stack.Screen name="Search" component={SearchScreen} options={{ title: 'Search' }} />
    </Stack.Navigator>
  );
}
