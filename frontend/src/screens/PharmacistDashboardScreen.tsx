import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';
import LoadingOverlay from '../components/LoadingOverlay';
import apiClient from '../api/apiClient';

type RootStackParamList = {
    MainApp: { role: string };
    Login: undefined;
};
type PharmacistDashboardScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList, params?: RootStackParamList[keyof RootStackParamList]) => void;
};

const PharmacistDashboardScreen = () => {
    const navigation = useNavigation<PharmacistDashboardScreenNavigationProp>();
    const [prescriptionId, setPrescriptionId] = useState('');
    const [patientEId, setPatientEId] = useState('');
    const [medicineDetails, setMedicineDetails] = useState('');
    const [dosageInfo, setDosageInfo] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [recentPurchases, setRecentPurchases] = useState<any[]>([]);

    useEffect(() => {
        setRecentPurchases([
            { id: '1', prescId: 'PRSC-1001', patient: 'P-12345', medicine: 'Amoxicillin (500mg) - 20 tabs', date: '2025-08-10' },
            { id: '2', prescId: 'PRSC-1002', patient: 'P-67890', medicine: 'Paracetamol (500mg) - 10 tabs', date: '2025-08-09' },
        ]);
    }, []);

    const handleRecordPurchase = async () => {
        setIsLoading(true);
        setErrorMessage('');

        if (!prescriptionId || !patientEId || !medicineDetails || !dosageInfo) {
            setErrorMessage('All fields are required.');
            setIsLoading(false);
            return;
        }

        try {
            await new Promise<void>(resolve => setTimeout(resolve, 1500));

            const newPurchase = {
                id: String(Date.now()),
                prescId: prescriptionId,
                patient: patientEId,
                medicine: medicineDetails,
                date: new Date().toLocaleDateString(),
            };
            setRecentPurchases([newPurchase, ...recentPurchases]);

            Alert.alert('Success', 'Medicine purchase recorded successfully!');
            setPrescriptionId('');
            setPatientEId('');
            setMedicineDetails('');
            setDosageInfo('');

        } catch (error: any) {
            console.error('Record Purchase Error:', error.response?.data || error.message);
            setErrorMessage(error.response?.data?.message || 'Failed to record purchase. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        await Keychain.resetGenericPassword({ service: 'userToken' });
        navigation.navigate('Login');
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Recording purchase..." />}
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Pharmacist Dashboard</Text>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Record Medicine Purchase</Text>
                    {errorMessage ? <Text style={styles.errorMessage}>{errorMessage}</Text> : null}
                    <TextInput
                        style={styles.input}
                        placeholder="Prescription ID (e.g., PRSC-1001)"
                        value={prescriptionId}
                        onChangeText={setPrescriptionId}
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Patient e-ID (e.g., P-12345)"
                        value={patientEId}
                        onChangeText={setPatientEId}
                        autoCapitalize="none"
                        placeholderTextColor="#999"
                    />
                    <TextInput
                        style={styles.textArea}
                        placeholder="Medicine Details (Name, Strength, Quantity)"
                        value={medicineDetails}
                        onChangeText={setMedicineDetails}
                        multiline
                        numberOfLines={3}
                        placeholderTextColor="#999"
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Dosage Information (e.g., 1 tablet, twice daily)"
                        value={dosageInfo}
                        onChangeText={setDosageInfo}
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity
                        style={styles.recordButton}
                        onPress={handleRecordPurchase}
                        disabled={isLoading}
                    >
                        <Text style={styles.recordButtonText}>Record Purchase</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Recent Purchases</Text>
                    {recentPurchases.length > 0 ? (
                        recentPurchases.map((purchase) => (
                            <View key={purchase.id} style={styles.purchaseItem}>
                                <Text style={styles.purchaseText}>{purchase.medicine}</Text>
                                <Text style={styles.purchaseSubText}>Patient: {purchase.patient} | Date: {purchase.date}</Text>
                                <TouchableOpacity style={styles.viewDetailsButton}>
                                    <Text style={styles.viewDetailsText}>View Details</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noPurchasesText}>No recent purchases to display.</Text>
                    )}
                    <TouchableOpacity style={styles.seeAllButton}>
                        <Text style={styles.seeAllButtonText}>View All Purchase History</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF5E6',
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
        color: '#FF9500',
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
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        paddingBottom: 10,
    },
    errorMessage: {
        color: '#D32F2F',
        textAlign: 'center',
        marginBottom: 10,
        fontSize: 14,
    },
    input: {
        width: '100%',
        padding: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        marginBottom: 15,
        fontSize: 16,
    },
    textArea: {
        width: '100%',
        padding: 12,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 10,
        marginBottom: 15,
        fontSize: 16,
        minHeight: 80,
        textAlignVertical: 'top',
    },
    recordButton: {
        backgroundColor: '#FF9500',
        paddingVertical: 15,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 8,
    },
    recordButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: '600',
    },
    purchaseItem: {
        backgroundColor: '#F8F8F8',
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        borderLeftWidth: 4,
        borderLeftColor: '#FF9500',
    },
    purchaseText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
    },
    purchaseSubText: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    viewDetailsButton: {
        marginTop: 10,
        paddingVertical: 5,
        paddingHorizontal: 10,
        backgroundColor: '#FF9500',
        borderRadius: 5,
    },
    viewDetailsText: {
        color: 'white',
        fontSize: 14,
    },
    noPurchasesText: {
        fontSize: 16,
        color: '#777',
        textAlign: 'center',
        marginVertical: 20,
    },
    seeAllButton: {
        marginTop: 15,
        backgroundColor: '#FFF5E6',
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    seeAllButtonText: {
        color: '#FF9500',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default PharmacistDashboardScreen;