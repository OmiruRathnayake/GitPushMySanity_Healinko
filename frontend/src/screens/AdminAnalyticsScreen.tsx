import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Dimensions, TouchableOpacity, RefreshControl } from 'react-native';
import { BarChart, PieChart } from 'react-native-charts-wrapper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { processColor } from 'react-native'; // Essential for converting hex colors to native format
import apiClient from '../api/apiClient';
import LoadingOverlay from '../components/LoadingOverlay';

const { width } = Dimensions.get('window'); // Get screen width for responsive chart sizing

// Define navigation types for type safety
type RootStackParamList = {
    AdminAnalytics: undefined;
    AdminDashboard: undefined; // Navigate back to Admin Dashboard
};
type AdminAnalyticsScreenNavigationProp = {
    goBack: () => void;
};

const AdminAnalyticsScreen = () => {
    const navigation = useNavigation<AdminAnalyticsScreenNavigationProp>();

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [analyticsData, setAnalyticsData] = useState<any>(null);
    const [refreshing, setRefreshing] = useState(false);

    // useFocusEffect to fetch data whenever the screen comes into focus
    useFocusEffect(
        useCallback(() => {
            fetchAnalyticsData();
        }, [])
    );

    const fetchAnalyticsData = async () => {
        setIsLoading(true);
        setError('');
        try {
            const response = await apiClient.get('/admin/analytics/summary');
            setAnalyticsData(response.data);
        } catch (err: any) {
            console.error('Error fetching analytics data:', err);
            setError(err.response?.data?.message || 'Failed to fetch analytics data.');
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchAnalyticsData();
    }, []);

    // Display loading overlay when data is being fetched for the first time
    if (isLoading && !refreshing) {
        return <LoadingOverlay message="Loading analytics..." />;
    }

    // Display error message if fetching data failed
    if (error) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Text style={styles.backButtonText}>← Back</Text>
                    </TouchableOpacity>
                    <Text style={styles.title}>Analytics</Text>
                </View>
                <Text style={styles.errorMessage}>{error}</Text>
            </View>
        );
    }

    // Prepare data for Bar Chart, filtering out departments with no appointments
    const barChartDataValues = analyticsData?.appointmentsByDepartment.map((item: any) => ({
        y: item.count,
        x: item.Department_Name,
    })).filter((item: any) => item.y > 0);

    // Prepare data for Pie Chart, assigning explicit colors for each status
    const pieChartDataValues = [
        { value: analyticsData?.completedAppointments || 0, label: 'Completed', color: '#34C759' }, // Green for completed
        { value: (analyticsData?.totalAppointments || 0) - (analyticsData?.completedAppointments || 0) - (analyticsData?.noShowAppointments || 0), label: 'Pending/Confirmed', color: '#007AFF' }, // Blue for pending/confirmed
        { value: analyticsData?.noShowAppointments || 0, label: 'No-Show', color: '#FF9500' }, // Orange for no-shows
    ].filter(item => item.value > 0); // Only include slices with values greater than 0

    const barDataConfig = {
        dataSets: [{
            values: barChartDataValues,
            label: 'Appointments',
            config: {
                // Apply processColor to the bar color
                color: processColor('#AF52DE'), // Admin purple color for bars
                drawValues: true,
                valueTextSize: 12,
                valueFormatter: '#', // Display raw number values on top of bars
            }
        }],
    };

    const pieDataConfig = {
        dataSets: [{
            values: pieChartDataValues.map(item => item.value),
            label: 'Appointment Status',
            config: {
                // Apply processColor to each color in the pie chart slices
                colors: pieChartDataValues.map(item => processColor(item.color)),
                sliceSpace: 2, // Space between slices
                selectionShift: 5, // How much a slice moves out when selected
                valueTextSize: 14,
                valueTextColor: processColor('white'), // Process white color for text on slices
                valueFormatter: "#.#%", // Display percentage values
                useValueColorForLine: true, // Use slice color for connecting lines
            }
        }],
    };

    return (
        <View style={styles.container}>
            {isLoading && refreshing && <LoadingOverlay message="Refreshing analytics..." />}

            {/* Header section with back button and title */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Text style={styles.backButtonText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>Analytics Dashboard</Text>
            </View>

            {/* Scrollable content area with pull-to-refresh */}
            <ScrollView
                style={styles.scrollView}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            >
                {/* Overall Summary Card */}
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryTitle}>Overall Summary</Text>
                    <Text style={styles.summaryItem}>Total Appointments: <Text style={styles.summaryValue}>{analyticsData?.totalAppointments}</Text></Text>
                    <Text style={styles.summaryItem}>Completed: <Text style={[styles.summaryValue, { color: '#34C759' }]}>{analyticsData?.completedAppointments}</Text></Text>
                    <Text style={styles.summaryItem}>No-Shows: <Text style={[styles.summaryValue, { color: '#FF9500' }]}>{analyticsData?.noShowAppointments}</Text></Text>
                    <Text style={styles.summaryItem}>Avg. Feedback Rating: <Text style={styles.summaryValue}>{analyticsData?.averageFeedbackRating?.toFixed(1)} / 5</Text></Text>
                </View>

                {/* Appointments by Department Bar Chart */}
                {barChartDataValues.length > 0 ? (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Appointments by Department</Text>
                        <BarChart
                            style={styles.chart}
                            data={barDataConfig}
                            xAxis={{
                                valueFormatter: barChartDataValues.map((item: any) => item.x),
                                position: 'BOTTOM',
                                granularityEnabled: true,
                                granularity: 1,
                                drawGridLines: false,
                                textSize: 12,
                                avoidFirstLastClipping: true,
                                labelRotationAngle: -45,
                                // Apply processColor here for xAxis textColor
                                textColor: processColor('#555'),
                            }}
                            yAxis={{
                                left: {
                                    drawGridLines: false,
                                    axisMinimum: 0,
                                    granularityEnabled: true,
                                    granularity: 1,
                                    // Apply processColor here for yAxis textColor
                                    textColor: processColor('#555'),
                                },
                                right: {
                                    enabled: false,
                                }
                            }}
                            chartDescription={{ text: '' }} // Hide chart description
                            legend={{ enabled: false }} // Hide legend for bar chart
                            gridBackgroundColor={processColor('#ffffff')} // Process background color
                            drawBarShadow={false}
                            drawValueAboveBar={true}
                            pinchZoom={false}
                            doubleTapToZoomEnabled={false}
                            highlights={[]}
                        />
                    </View>
                ) : (
                    <Text style={styles.noDataText}>No department data available for bar chart.</Text>
                )}

                {/* Appointment Status Distribution Pie Chart */}
                {pieChartDataValues.length > 0 ? (
                    <View style={styles.chartCard}>
                        <Text style={styles.chartTitle}>Appointment Status Distribution</Text>
                        <PieChart
                            style={styles.chart}
                            chartDescription={{ text: '' }} // Hide chart description
                            data={pieDataConfig}
                            legend={{
                                enabled: true,
                                verticalAlignment: "CENTER",
                                horizontalAlignment: "RIGHT",
                                orientation: "VERTICAL",
                                drawInside: false,
                                wordWrapEnabled: true,
                                textSize: 14,
                                formSize: 14,
                                formToTextSpace: 5,
                                // Apply processColor here for legend textColor
                                textColor: processColor('#333'),
                            }}
                            highlights={[]}
                            entryLabelColor={processColor('black')} // Process color for entry labels (if enabled)
                            entryLabelTextSize={12}
                            drawEntryLabels={false} // Hide entry labels on the slices themselves
                            rotationEnabled={false}
                            styledCenterText={{ text: `Total:\n${analyticsData?.totalAppointments}`, color: processColor('#333'), size: 18 }} // Process color for center text
                            usePercentValues={true}
                            holeRadius={58}
                            transparentCircleRadius={61}
                        />
                    </View>
                ) : (
                    <Text style={styles.noDataText}>No status data available for pie chart.</Text>
                )}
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
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
    },
    backButton: {
        marginRight: 20,
    },
    backButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#AF52DE',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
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
    summaryCard: {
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
    summaryTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#EEE',
        paddingBottom: 10,
    },
    summaryItem: {
        fontSize: 16,
        color: '#666',
        marginBottom: 5,
    },
    summaryValue: {
        fontWeight: 'bold',
        color: '#333',
    },
    chartCard: {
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
    chartTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        textAlign: 'center',
    },
    chart: {
        width: width - 70, // Make chart responsive to screen width
        height: 250,
        alignSelf: 'center',
    },
    noDataText: {
        fontSize: 16,
        color: '#777',
        textAlign: 'center',
        marginVertical: 20,
    },
});

export default AdminAnalyticsScreen;