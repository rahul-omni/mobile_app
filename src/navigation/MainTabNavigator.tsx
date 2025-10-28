// src/navigation/MainTabNavigator.tsx
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MainTabParamList, CasesStackParamList, ProfileStackParamList } from '../types/navigation';
import { theme } from '../theme';

// Import screens
import CasesListScreen from '../screens/cases/CasesListScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import CaseDetailsScreen from '../screens/cases/CaseDetailsScreen';
import NewCaseScreen from '../screens/cases/NewCaseScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';

// Tab Icons (using Expo vector icons)
import { Ionicons } from '@expo/vector-icons';

const Tab = createBottomTabNavigator<MainTabParamList>();
const CasesStack = createStackNavigator<CasesStackParamList>();
const ProfileStack = createStackNavigator<ProfileStackParamList>();

// Stack Navigators
const CasesStackNavigator = () => (
  <CasesStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <CasesStack.Screen name="CasesList" component={CasesListScreen} />
    <CasesStack.Screen 
      name="CaseDetails" 
      component={CaseDetailsScreen}
      options={{
        headerShown: true,
        title: 'Case Details',
        headerBackTitle: '',
      }}
    />
    <CasesStack.Screen 
      name="NewCase" 
      component={NewCaseScreen}
      options={{
        headerShown: true,
        title: 'New Case',
        headerBackTitle: '',
      }}
    />
  </CasesStack.Navigator>
);

const ProfileStackNavigator = () => (
  <ProfileStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <ProfileStack.Screen name="ProfileScreen" component={ProfileScreen} />
    <ProfileStack.Screen 
      name="Settings" 
      component={SettingsScreen}
      options={{
        headerShown: true,
        title: 'Settings',
        headerBackTitle: '',
      }}
    />
    <ProfileStack.Screen 
      name="EditProfile" 
      component={EditProfileScreen}
      options={{
        headerShown: true,
        title: 'Edit Profile',
        headerBackTitle: '',
      }}
    />
  </ProfileStack.Navigator>
);

const MainTabNavigator: React.FC = () => {
  const insets = useSafeAreaInsets();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Cases') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: theme.colors.primary.default,
        tabBarInactiveTintColor: theme.colors.muted.default,
        tabBarStyle: {
          backgroundColor: theme.colors.background.light,
          borderTopColor: theme.colors.border.default,
          paddingBottom: Math.max(insets.bottom, 5),
          paddingTop: 5,
          height: 60 + Math.max(insets.bottom, 0),
        },
        tabBarLabelStyle: {
          fontSize: theme.typography.fontSize.xs,
          fontWeight: '500',
        },
        headerShown: false,
      })}
      initialRouteName="Cases"
    >
      <Tab.Screen 
        name="Cases" 
        component={CasesStackNavigator}
        options={{ tabBarLabel: 'Cases' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileStackNavigator}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
};

export default MainTabNavigator;
