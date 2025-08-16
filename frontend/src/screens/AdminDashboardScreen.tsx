import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';

type RootStackParamList = {
    MainApp: { role: string };
    Login: undefined;
    AdminAnalytics: undefined;
};
type AdminDashboardScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList, params?: RootStackParamList[keyof RootStackParamList]) => void;
    dispatch: any;
};

const AdminDashboardScreen = () => {
    const navigation = useNavigation<AdminDashboardScreenNavigationProp>();

    const handleLogout = async () => {
        await Keychain.resetGenericPassword({ service: 'userToken' });
        navigation.navigate('Login');
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Admin Dashboard</Text>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Manage User Accounts</Text>
                    <Text style={styles.cardDescription}>View, add, edit, or deactivate citizen, officer, and pharmacist accounts. Approve new registrations.</Text>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => Alert.alert("Feature Coming Soon", "User Management screen will be implemented here.")}
                    >
                        <Text style={styles.actionButtonText}>Go to User Management</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Manage Providers & Facilities</Text>
                    <Text style={styles.cardDescription}>Add, edit, or remove officers, departments, and manage their appointment schedules.</Text>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#007AFF' }]}
                        onPress={() => Alert.alert("Feature Coming Soon", "Provider & Facility Management screen will be implemented here.")}
                    >
                        <Text style={styles.actionButtonText}>Access Provider Settings</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Manage Medical Reference Data</Text>
                    <Text style={styles.cardDescription}>Maintain lists of services offered, medical codes, and other core system data.</Text>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#34C759' }]}
                        onPress={() => Alert.alert("Feature Coming Soon", "Medical Reference Data management screen will be implemented here.")}
                    >
                        <Text style={styles.actionButtonText}>Update Medical Data</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Analytics for Optimization</Text>
                    <Text style={styles.cardDescription}>View key metrics like peak booking hours, departmental load, and no-show rates to optimize services.</Text>
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#FF9500' }]}
                        onPress={() => navigation.navigate('AdminAnalytics')}
                    >
                        <Text style={styles.actionButtonText}>View Analytics Dashboard</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#EAE6FF',
        paddingTop: 60,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    welcomeText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#AF52DE',
    },
    logoutButton: {
        backgroundColor: '#D32F2F',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 4,
    },
    logoutButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 16,
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 15,
    },
    card: {
        backgroundColor: 'white',
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 6,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        paddingBottom: 10,
    },
    cardDescription: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    actionButton: {
        backgroundColor: '#AF52DE',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    actionButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default AdminDashboardScreen;