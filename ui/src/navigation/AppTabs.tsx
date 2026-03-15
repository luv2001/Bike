import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from '../screens/HomeScreen';
import PostScreen from '../screens/PostScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

function AppTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#0f172a',
        tabBarInactiveTintColor: '#94a3b8',
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 18,
          height: 64,
          borderTopWidth: 0,
          borderRadius: 20,
          backgroundColor: '#ffffff',
          paddingVertical: 8,
          shadowColor: '#0f172a',
          shadowOpacity: 0.12,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
        },
        tabBarItemStyle: {
          borderRadius: 12,
          marginHorizontal: 6,
        },
        tabBarActiveBackgroundColor: '#eff6ff',
        tabBarIcon: ({ color, size }) => {
          const icon = route.name === 'Home' ? '⌂' : route.name === 'Post' ? '+' : '◎';
          return <Text style={{ color, fontSize: size }}>{icon}</Text>;
        },
      })}>
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Public Feed' }} />
      <Tab.Screen name="Post" component={PostScreen} options={{ title: 'Add Vehicle' }} />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'My Progress' }}
      />
    </Tab.Navigator>
  );
}

export default AppTabs;
