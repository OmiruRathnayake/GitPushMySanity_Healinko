import React, { useState, useEffect } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { ActivityIndicator, Text, View } from 'react-native';
import * as Keychain from 'react-native-keychain';

import LoginScreen from '../screens/LoginScreen';
import AdminAuthScreen from '../screens/AdminAuthScreen';
import CitizenDashboardScreen from '../screens/CitizenDashboardScreen';
import OfficerDashboardScreen from '../screens/OfficerDashboardScreen';
import PharmacistDashboardScreen from '../screens/PharmacistDashboardScreen';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import BookAppointmentScreen from '../screens/BookAppointmentScreen';
import UploadDocumentScreen from '../screens/UploadDocumentScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import AdminAnalyticsScreen from '../screens/AdminAnalyticsScreen';

export type RootStackParamList = {
    Login: undefined;
    AdminAuth: undefined;
    MainApp: { role: string };
    CitizenDashboard: undefined;
    OfficerDashboard: undefined;
    PharmacistDashboard: undefined;
    AdminDashboard: undefined;
    BookAppointment: undefined;
    UploadDocument: { appointmentId: string, requiredDocs: string };
    Feedback: { appointmentId: string, serviceName: string };
    AdminAnalytics: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

const AuthenticatedAppContent: React.FC<{ route: any }> = ({ route }) => {
    const { role } = route.params;

    switch (role) {
        case 'citizen':
            return <CitizenDashboardScreen />;
        case 'officer':
            return <OfficerDashboardScreen />;
        case 'pharmacist':
            return <PharmacistDashboardScreen />;
        case 'admin':
            return <AdminDashboardScreen />;
        default:
            return (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text>Unknown User Role. Please log in again.</Text>
                </View>
            );
    }
};

const AppNavigator = () => {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
    const [userRole, setUserRole] = useState<string | null>(null);

    useEffect(() => {
        const checkLoginStatus = async () => {
            try {
                const credentials = await Keychain.getGenericPassword({ service: 'userToken' });
                if (credentials) {
                    setIsLoggedIn(true);
                    setUserRole(credentials.username);
                } else {
                    setIsLoggedIn(false);
                    setUserRole(null);
                }
            } catch (error) {
                console.error('Keychain access error during startup:', error);
                setIsLoggedIn(false);
                setUserRole(null);
            }
        };
        checkLoginStatus();
    }, []);

    if (isLoggedIn === null) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F0F0F0' }}>
                <ActivityIndicator size="large" color="#0000ff" />
                <Text style={{ marginTop: 10, fontSize: 16 }}>Loading app...</Text>
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {isLoggedIn ? (
                    <>
                        <Stack.Screen name="MainApp" component={AuthenticatedAppContent} initialParams={{ role: userRole ?? undefined }} />
                        <Stack.Screen name="CitizenDashboard" component={CitizenDashboardScreen} />
                        <Stack.Screen name="OfficerDashboard" component={OfficerDashboardScreen} />
                        <Stack.Screen name="PharmacistDashboard" component={PharmacistDashboardScreen} />
                        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
                        <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
                        <Stack.Screen name="UploadDocument" component={UploadDocumentScreen} />
                        <Stack.Screen name="Feedback" component={FeedbackScreen} />
                        <Stack.Screen name="AdminAnalytics" component={AdminAnalyticsScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="AdminAuth" component={AdminAuthScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;