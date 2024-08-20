import { useEffect, useState } from "react";
import { check, checkNotifications, PERMISSIONS, PermissionStatus, RESULTS } from "react-native-permissions";
import PushNotificationIOS from "@react-native-community/push-notification-ios";
import { Alert } from "react-native";
import Geolocation, { GeolocationResponse } from "@react-native-community/geolocation";
import { openSettings } from 'react-native-permissions';
import { useAppState } from "./useAppState";


export const usePermissions = () => {
    const { appState } = useAppState();
    const [locationEnabled, setLocationEnabled] = useState<boolean | undefined>(undefined);
    const [notificationsEnabled, setNotificationsEnabled] = useState<boolean | undefined>(undefined);

    const [deviceToken, setDeviceToken] = useState<string>();

    const [watchID, setWatchID] = useState<number | undefined>(undefined);
    const [devicePosition, setDevicePosition] = useState<GeolocationResponse>();
    const [currentLocation, setCurrentLocation] = useState<GeolocationResponse>();

    // set enabled/disabled
    useEffect(() => {
        if (appState != "active") return;

        (async () => {
            const notificationPermission = await checkNotificationPermissions();
            setNotificationsEnabled(notificationPermission == RESULTS.GRANTED);

            const locationWhenInUsePermission = await checkLocationWhenInUsePermission();
            const locationAlwaysPermission = await checkLocationAlwaysPermission();
            setLocationEnabled(locationWhenInUsePermission == RESULTS.GRANTED || locationAlwaysPermission == RESULTS.GRANTED)
        })();
    }, [appState]);

    // register for notifications enabled/disabled
    useEffect(() => {
        (async () => {
            PushNotificationIOS.addEventListener("register", onRegisterForNotifications);
            PushNotificationIOS.addEventListener("registrationError", onRegistrationError);
        })();

        return () => {
            PushNotificationIOS.removeEventListener("register");
            PushNotificationIOS.removeEventListener("registrationError");
        };
    });

    const checkLocationAlwaysPermission = async (): Promise<PermissionStatus> => {
        return await check(PERMISSIONS.IOS.LOCATION_ALWAYS);
    };

    const checkLocationWhenInUsePermission = async (): Promise<PermissionStatus> => {
        return await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
    };

    const checkNotificationPermissions = async (): Promise<PermissionStatus> => {
        return (await checkNotifications()).status;
    };

    const requestNotificationPermission = async (): Promise<void> => {
        const res = await PushNotificationIOS.requestPermissions();
        if (res.authorizationStatus !== 2) {
            Alert.alert("Notificari blocate.", "Trebuie activate notificarile din setarile device-ului.", [{
                isPreferred: true,
                onPress: async () => {
                    await openSettings();
                },
                text: "Deschide setarile"
            }]);
        }
    }

    const requestLocationPermission = async (): Promise<void> => {
        Geolocation.requestAuthorization(
            () => {
                setLocationEnabled(true);
            },
            (
                error: {
                    code: number;
                    message: string;
                    PERMISSION_DENIED: number;
                    POSITION_UNAVAILABLE: number;
                    TIMEOUT: number;
                }
            ) => {
                Alert.alert("Locatia a fost refuzata.", "Trebuie activata locatia din setarile device-ului.", [{
                    isPreferred: true,
                    onPress: async () => {
                        await openSettings();
                    },
                    text: "Deschide setarile"
                }]);
            }
        )
    }

    const onRegisterForNotifications = async (deviceToken: string): Promise<void> => {
        const permission = await checkNotificationPermissions();
        setDeviceToken(deviceToken);
        setNotificationsEnabled(permission == RESULTS.GRANTED);
    };

    const onRegistrationError = (error: {
        message: string;
        code: number;
        details: any;
    }): void => {
        Alert.alert(error.code.toString(), `${error.message}. ${JSON.stringify(error.details)}`);
    };

    const watchDeviceLocation = () => {
        const int = Geolocation.watchPosition((position) => setDevicePosition(position),
            (error) => { },
            {
                enableHighAccuracy: true,
                timeout: 10 * 60 * 1000, // (Default 10 minutes, milliseconds)
                distanceFilter: 1,
            }
        );

        setWatchID(int);
    };

    const clearDeviceLocationWatch = () => {
        if (!watchID) return;
        Geolocation.clearWatch(watchID);
    };

    const getCurrentLocation = () => {
        Geolocation.getCurrentPosition((position) => {
            setCurrentLocation(position);
        }, (error) => {
            Alert.alert(JSON.stringify(error));
            console.log(error);
        }, {
            timeout: 10000, // (Default 10 minutes, milliseconds)
            enableHighAccuracy: true,
            maximumAge: 5000,
        });
    };

    return { locationEnabled, notificationsEnabled, deviceToken, requestLocationPermission, requestNotificationPermission, watchDeviceLocation, clearDeviceLocationWatch, devicePosition, currentLocation, getCurrentLocation }
};