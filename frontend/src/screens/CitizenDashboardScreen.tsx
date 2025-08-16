import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Modal, TextInput, RefreshControl } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import * as Keychain from 'react-native-keychain';
import QRCode from 'react-native-qrcode-svg';
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';

type RootStackParamList = {
    MainApp: { role: string };
    Login: undefined;
    BookAppointment: undefined;
    UploadDocument: { appointmentId: string, requiredDocs: string };
    Feedback: { appointmentId: string, serviceName: string };
};
type CitizenDashboardScreenNavigationProp = {
    navigate: (screen: keyof RootStackParamList, params?: RootStackParamList[keyof RootStackParamList]) => void;
    dispatch: any;
};

const CitizenDashboardScreen = () => {
    const navigation = useNavigation<CitizenDashboardScreenNavigationProp>();
    const [upcomingAppointments, setUpcomingAppointments] = useState<any[]>([]);
    const [pastAppointments, setPastAppointments] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
    const [currentAppointmentForFeedback, setCurrentAppointmentForFeedback] = useState<any>(null);
    const [rating, setRating] = useState(0);
    const [comments, setComments] = useState('');

    useFocusEffect(
        useCallback(() => {
            fetchAppointments();
        }, [])
    );

    const fetchAppointments = async () => {
        setIsLoading(true);
        setError('');
        try {
            const response = await apiClient.get('/citizen/appointments/my');
            const data = response.data;
            const now = new Date();

            const upcoming = data.appointments.filter((appt: any) =>
                new Date(`${appt.Appointment_Date}T${appt.Appointment_Time}`) >= now &&
                appt.Status !== 'Cancelled_By_Citizen' &&
                appt.Status !== 'Cancelled_By_Officer'
            );
            const past = data.appointments.filter((appt: any) =>
                new Date(`${appt.Appointment_Date}T${appt.Appointment_Time}`) < now ||
                appt.Status === 'Completed' ||
                appt.Status === 'No_Show' ||
                appt.Status.startsWith('Cancelled')
            );

            setUpcomingAppointments(upcoming);
            setPastAppointments(past);
        } catch (err: any) {
            console.error('Error fetching citizen appointments:', err);
            setError(err.response?.data?.message || 'Failed to fetch appointments.');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchAppointments();
    }, []);

    const handleLogout = async () => {
        await Keychain.resetGenericPassword({ service: 'userToken' });
        navigation.navigate('Login');
    };

    const handleFeedbackRequest = (appointment: any) => {
        setCurrentAppointmentForFeedback(appointment);
        setFeedbackModalVisible(true);
    };

    const submitFeedback = async () => {
        if (!currentAppointmentForFeedback || rating === 0) {
            Alert.alert("Error", "Please provide a rating (1-5 stars).");
            return;
        }
        setIsLoading(true);
        try {
            await apiClient.post('/citizen/feedback', {
                appointmentId: currentAppointmentForFeedback.Appointment_ID,
                rating: rating,
                comments: comments,
            });
            Alert.alert("Success", "Feedback submitted successfully!");
            setFeedbackModalVisible(false);
            setCurrentAppointmentForFeedback(null);
            setRating(0);
            setComments('');
            fetchAppointments();
        } catch (err: any) {
            Alert.alert("Error", err.response?.data?.message || "Failed to submit feedback.");
        } finally {
            setIsLoading(false);
        }
    };

    const formatDateTime = (date: string, time: string) => {
        const d = new Date(`${date}T${time}`);
        return d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    };

    return (
        <View style={styles.container}>
            {isLoading && <LoadingOverlay message="Loading dashboard..." />}
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Hello, Citizen!</Text>
                <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                    <Text style={styles.logoutButtonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            {error ? <Text style={styles.errorMessage}>{error}</Text> : null}

            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Upcoming Appointments</Text>
                    {upcomingAppointments.length > 0 ? (
                        upcomingAppointments.map((appt) => (
                            <View key={appt.Appointment_ID} style={styles.appointmentItem}>
                                <Text style={styles.appointmentText}>{appt.Service_Name}</Text>
                                <Text style={styles.appointmentSubText}>Dept: {appt.Department_Name}</Text>
                                <Text style={styles.appointmentSubText}>Date & Time: {formatDateTime(appt.Appointment_Date, appt.Appointment_Time)}</Text>
                                <Text style={styles.appointmentSubText}>
                                    Status: <Text style={{ fontWeight: 'bold', color: appt.Status === 'Confirmed' ? '#34C759' : '#FF9500' }}>
                                        {appt.Status}
                                    </Text>
                                </Text>
                                <View style={styles.qrCodeContainer}>
                                    <Text style={styles.qrCodeLabel}>Show this QR at Service Point:</Text>
                                    <QRCode value={appt.QR_Code_Ref || 'N/A'} size={100} />
                                    <Text style={styles.referenceText}>Ref: {appt.Reference_Number}</Text>
                                </View>
                                <TouchableOpacity
                                    style={styles.uploadDocButton}
                                    onPress={() => navigation.navigate('UploadDocument', {
                                        appointmentId: appt.Appointment_ID,
                                        requiredDocs: appt.Required_Documents_List || '[]'
                                    })}
                                >
                                    <Text style={styles.uploadDocButtonText}>Upload Documents</Text>
                                </TouchableOpacity>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noRecordsText}>No upcoming appointments.</Text>
                    )}
                    <TouchableOpacity style={styles.bookAppointmentButton} onPress={() => navigation.navigate('BookAppointment')}>
                        <Text style={styles.bookAppointmentButtonText}>Book New Appointment</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Past Appointments</Text>
                    {pastAppointments.length > 0 ? (
                        pastAppointments.map((appt) => (
                            <View key={appt.Appointment_ID} style={styles.appointmentItem}>
                                <Text style={styles.appointmentText}>{appt.Service_Name}</Text>
                                <Text style={styles.appointmentSubText}>Dept: {appt.Department_Name}</Text>
                                <Text style={styles.appointmentSubText}>Date & Time: {formatDateTime(appt.Appointment_Date, appt.Appointment_Time)}</Text>
                                <Text style={styles.appointmentSubText}>Status: <Text style={{ fontWeight: 'bold' }}>{appt.Status}</Text></Text>
                                {appt.Status === 'Completed' && !appt.feedback_id && (
                                    <TouchableOpacity style={styles.feedbackButton} onPress={() => handleFeedbackRequest(appt)}>
                                        <Text style={styles.feedbackButtonText}>Provide Feedback</Text>
                                    </TouchableOpacity>
                                )}
                                {appt.Status === 'Completed' && appt.feedback_id && (
                                    <Text style={styles.feedbackSubmittedText}>Feedback Submitted</Text>
                                )}
                            </View>
                        ))
                    ) : (
                        <Text style={styles.noRecordsText}>No past appointments.</Text>
                    )}
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Notifications</Text>
                    <Text style={styles.noRecordsText}>No new notifications.</Text>
                    <TouchableOpacity style={styles.seeAllButton}>
                        <Text style={styles.seeAllButtonText}>View All Notifications</Text>
                    </TouchableOpacity>
                </View>

                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={feedbackModalVisible}
                    onRequestClose={() => setFeedbackModalVisible(false)}
                >
                    <View style={styles.centeredView}>
                        <View style={styles.modalView}>
                            <Text style={styles.modalTitle}>Provide Feedback</Text>
                            <Text style={styles.modalSubText}>For: {currentAppointmentForFeedback?.Service_Name}</Text>
                            <Text style={styles.ratingLabel}>Rate your experience (1-5):</Text>
                            <View style={styles.ratingContainer}>
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TouchableOpacity key={star} onPress={() => setRating(star)}>
                                        <Text style={[styles.star, rating >= star ? styles.starFilled : {}]}>★</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <TextInput
                                style={styles.feedbackInput}
                                placeholder="Your comments (optional)"
                                multiline
                                numberOfLines={4}
                                value={comments}
                                onChangeText={setComments}
                                placeholderTextColor="#999"
                            />
                            <View style={styles.modalButtonContainer}>
                                <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setFeedbackModalVisible(false)}>
                                    <Text style={styles.buttonText}>Cancel</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={[styles.modalButton, styles.submitButton]} onPress={submitFeedback}>
                                    <Text style={styles.buttonText}>Submit</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>

            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#E6F0FF',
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
        color: '#007AFF',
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
    errorMessage: {
        color: '#D32F2F',
        textAlign: 'center',
        marginBottom: 15,
        fontSize: 16,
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
    appointmentItem: {
        backgroundColor: '#F8F8F8',
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        borderLeftWidth: 4,
        borderLeftColor: '#007AFF',
    },
    appointmentText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    appointmentSubText: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    qrCodeContainer: {
        alignItems: 'center',
        marginVertical: 15,
        padding: 10,
        backgroundColor: '#E0E0E0',
        borderRadius: 8,
    },
    qrCodeLabel: {
        fontSize: 14,
        color: '#555',
        marginBottom: 5,
    },
    referenceText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
        marginTop: 5,
    },
    uploadDocButton: {
        marginTop: 10,
        backgroundColor: '#34C759',
        paddingVertical: 8,
        borderRadius: 8,
        alignItems: 'center',
    },
    uploadDocButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 15,
    },
    bookAppointmentButton: {
        backgroundColor: '#FFD700',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
        marginTop: 20,
    },
    bookAppointmentButtonText: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 16,
    },
    noRecordsText: {
        fontSize: 16,
        color: '#777',
        textAlign: 'center',
        marginVertical: 20,
    },
    seeAllButton: {
        marginTop: 15,
        backgroundColor: '#E6F0FF',
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    seeAllButtonText: {
        color: '#007AFF',
        fontWeight: 'bold',
        fontSize: 16,
    },
    feedbackButton: {
        backgroundColor: '#6A5ACD',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 10,
    },
    feedbackButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 15,
    },
    feedbackSubmittedText: {
        fontSize: 14,
        color: '#34C759',
        fontWeight: 'bold',
        marginTop: 10,
        textAlign: 'center',
    },
    centeredView: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalView: {
        margin: 20,
        backgroundColor: "white",
        borderRadius: 20,
        padding: 35,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        width: '90%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    modalSubText: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
        textAlign: 'center',
    },
    ratingLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
    },
    ratingContainer: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    star: {
        fontSize: 30,
        color: '#D3D3D3',
        marginHorizontal: 5,
    },
    starFilled: {
        color: '#FFD700',
    },
    feedbackInput: {
        width: '100%',
        height: 100,
        borderColor: '#E0E0E0',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginBottom: 20,
        textAlignVertical: 'top',
        fontSize: 16,
        color: '#333',
    },
    modalButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
    },
    modalButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 10,
        minWidth: 100,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        elevation: 3,
    },
    cancelButton: {
        backgroundColor: '#95A5A6',
    },
    submitButton: {
        backgroundColor: '#007AFF',
    },
    buttonText: {
        color: 'white',
        fontWeight: 'bold',
    },
});

export default CitizenDashboardScreen;