import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, RefreshControl, Linking } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';

type RootStackParamList = {
    MainApp: { role: string };
    Login: undefined;
};
type OfficerDashboardScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList, params?: RootStackParamList[keyof RootStackParamList]) => void;
    dispatch: any;
};

const OfficerDashboardScreen = () => {
    const navigation = useNavigation<OfficerDashboardScreenNavigationProp>();
    const [appointments, setAppointments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [filterStatus, setFilterStatus] = useState<'Pending' | 'Confirmed' | 'Completed'>('Pending');
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            fetchOfficerAppointments(filterStatus);
        }, [filterStatus])
    );

    const fetchOfficerAppointments = async (status: string = '') => {
        setIsLoading(true);
        setError('');
        try {
            const endpoint = status ? `/officer/appointments?status=${status}` : '/officer/appointments';
            const response = await apiClient.get(endpoint);
            setAppointments(response.data.appointments);
        } catch (err: any) {
            console.error('Error fetching officer appointments:', err);
            setError(err.response?.data?.message || 'Failed to fetch appointments.');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchOfficerAppointments(filterStatus);
    }, [filterStatus]);

    const updateAppointmentStatus = async (appointmentId: string, newStatus: string) => {
        setIsLoading(true);
        try {
            await apiClient.put(`/officer/appointments/${appointmentId}/status`, { status: newStatus });
            Alert.alert("Success", `Appointment status updated to ${newStatus}.`);
            fetchOfficerAppointments(filterStatus);
        } catch (err: any) {
            Alert.alert("Error", err.response?.data?.message || `Failed to update status to ${newStatus}.`);
        } finally {
            setIsLoading(false);
        }
    };

    const reviewDocument = async (documentId: number, reviewStatus: 'Approved' | 'Rejected', comments?: string) => {
        setIsLoading(true);
        try {
            await apiClient.put(`/officer/documents/${documentId}/review`, { reviewStatus, officerComments: comments });
            Alert.alert("Success", `Document reviewed as ${reviewStatus}.`);
            fetchOfficerAppointments(filterStatus);
        } catch (err: any) {
            Alert.alert("Error", err.response?.data?.message || `Failed to review document.`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        await Keychain.resetGenericPassword({ service: 'userToken' });
        navigation.navigate('Login');
    };

    const formatDateTime = (date: string, time: string) => {
        const d = new Date(`${date}T${time}`);
        return d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    };

    const openDocumentUrl = (url: string) => {
        Linking.openURL(url).catch(err => Alert.alert("Error", "Could not open document: " + err.message));
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Loading appointments..." />}
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Government Officer Dashboard</Text>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.filterContainer}>
                {['Pending', 'Confirmed', 'Completed'].map(status => (
                    <TouchableOpacity
                        key={status}
                        style={[styles.filterButton, filterStatus === status && styles.filterButtonActive]}
                        onPress={() => setFilterStatus(status as 'Pending' | 'Confirmed' | 'Completed')}
                    >
                        <Text style={styles.filterButtonText}>{status}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {error ? <Text style={styles.errorMessage}>{error}</Text> : null}

            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {appointments.length > 0 ? (
                    appointments.map((appt) => (
                        <View key={appt.Appointment_ID} style={styles.appointmentCard}>
                            <Text style={styles.apptTitle}>{appt.Service_Name}</Text>
                            <Text style={styles.apptDetail}>Citizen: {appt.CitizenName || 'N/A'} (NIC: {appt.CitizenNIC || 'N/A'})</Text>
                            <Text style={styles.apptDetail}>Date & Time: {formatDateTime(appt.Appointment_Date, appt.Appointment_Time)}</Text>
                            <Text style={styles.apptDetail}>Reference: {appt.Reference_Number}</Text>
                            <Text style={styles.apptStatus}>Status: <Text style={{ fontWeight: 'bold' }}>{appt.Status}</Text></Text>

                            {appt.documents && appt.documents.length > 0 && (
                                <View style={styles.documentSection}>
                                    <Text style={styles.documentHeader}>Pre-submitted Documents:</Text>
                                    {appt.documents.map((doc: any) => (
                                        <View key={doc.Document_ID} style={styles.documentItem}>
                                            <Text style={styles.docTypeText}>{doc.Document_Type}</Text>
                                            <Text style={styles.docStatusText}>
                                                Status: <Text style={{fontWeight: 'bold', color: doc.Review_Status === 'Approved' ? '#34C759' : doc.Review_Status === 'Rejected' ? '#D32F2F' : '#FF9500'}}>
                                                    {doc.Review_Status}
                                                </Text>
                                            </Text>
                                            <TouchableOpacity onPress={() => openDocumentUrl(doc.File_URL)} style={styles.viewDocButton}>
                                                <Text style={styles.viewDocButtonText}>View Document</Text>
                                            </TouchableOpacity>
                                            {doc.Review_Status === 'Pending' && (
                                                <View style={styles.docReviewActions}>
                                                    <TouchableOpacity
                                                        onPress={() => reviewDocument(doc.Document_ID, 'Approved')}
                                                        style={[styles.reviewButton, { backgroundColor: '#34C759' }]}
                                                    >
                                                        <Text style={styles.reviewButtonText}>Approve</Text>
                                                    </TouchableOpacity>
                                                    <TouchableOpacity
                                                        onPress={() => reviewDocument(doc.Document_ID, 'Rejected', 'Please upload a clearer copy or missing pages.')}
                                                        style={[styles.reviewButton, { backgroundColor: '#D32F2F' }]}
                                                    >
                                                        <Text style={styles.reviewButtonText}>Reject</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                        </View>
                                    ))}
                                </View>
                            )}

                            {appt.Status === 'Pending' && (
                                <TouchableOpacity
                                    style={[styles.actionButton, { backgroundColor: '#34C759' }]}
                                    onPress={() => updateAppointmentStatus(appt.Appointment_ID, 'Confirmed')}
                                >
                                    <Text style={styles.actionButtonText}>Confirm Appointment</Text>
                                </TouchableOpacity>
                            )}
                            {appt.Status === 'Confirmed' && (
                                <TouchableOpacity
                                    style={[styles.actionButton, { backgroundColor: '#007AFF' }]}
                                    onPress={() => updateAppointmentStatus(appt.Appointment_ID, 'Completed')}
                                >
                                    <Text style={styles.actionButtonText}>Mark as Completed</Text>
                                </TouchableOpacity>
                            )}
                            {['Pending', 'Confirmed'].includes(appt.Status) && (
                                <TouchableOpacity
                                    style={[styles.actionButton, { backgroundColor: '#FF9500' }]}
                                    onPress={() => Alert.alert("Feature Coming Soon", "Reschedule/Cancel functionality will be implemented here.")}
                                >
                                    <Text style={styles.actionButtonText}>Reschedule / Cancel</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))
                ) : (
                    <Text style={styles.noAppointmentsText}>No {filterStatus.toLowerCase()} appointments.</Text>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E9FAE9',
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
        color: '#34C759',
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
    filterContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 15,
        paddingHorizontal: 15,
    },
    filterButton: {
        paddingVertical: 10,
        paddingHorizontal: 15,
        borderRadius: 20,
        backgroundColor: '#F0F0F0',
        borderWidth: 1,
        borderColor: '#D0D0D0',
    },
    filterButtonActive: {
        backgroundColor: '#34C759',
        borderColor: '#27AE60',
    },
    filterButtonText: {
        color: '#333',
        fontWeight: 'bold',
    },
    scrollView: {
        flex: 1,
        paddingHorizontal: 15,
    },
    errorMessage: {
        color: '#D32F2F',
        textAlign: 'center',
        marginBottom: 15,
        fontSize: 16,
    },
    appointmentCard: {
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
    apptTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    apptDetail: {
        fontSize: 15,
        color: '#666',
        marginBottom: 4,
    },
    apptStatus: {
        fontSize: 15,
        color: '#333',
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    documentSection: {
        marginTop: 15,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: '#EEE',
    },
    documentHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    documentItem: {
        backgroundColor: '#F0F8FF',
        borderRadius: 8,
        padding: 10,
        marginBottom: 8,
        borderLeftWidth: 3,
        borderLeftColor: '#007AFF',
    },
    docTypeText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
    },
    docStatusText: {
        fontSize: 13,
        color: '#555',
        marginTop: 3,
    },
    viewDocButton: {
        backgroundColor: '#007AFF',
        paddingVertical: 5,
        paddingHorizontal: 10,
        borderRadius: 5,
        marginTop: 5,
        alignSelf: 'flex-start',
    },
    viewDocButtonText: {
        color: 'white',
        fontSize: 13,
    },
    docReviewActions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginTop: 10,
    },
    reviewButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
        minWidth: 80,
        alignItems: 'center',
    },
    reviewButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
    actionButton: {
        backgroundColor: '#AF52DE',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 15,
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
    noAppointmentsText: {
        fontSize: 16,
        color: '#777',
        textAlign: 'center',
        marginVertical: 20,
    },
});

export default OfficerDashboardScreen;