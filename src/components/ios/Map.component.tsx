import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FC, Fragment, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Alert, Modal, Pressable, SafeAreaView, Dimensions, Image } from "react-native";

import MapView, { Callout, MapCallout, MapMarker, Marker, Region } from "react-native-maps";
import { BearService } from "../../services/Bear.service";
import { AddBearModal } from "./AddBear.modal";
import { BearDto, CreateBearDto } from "../../business/DTO/bear/bear.dto";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { UserInfo } from "../../business/DTO/user/user.dto";
import { UserService } from "../../services/User.service";
import DeviceInfo from "react-native-device-info";
import PushNotificationIOS from "@react-native-community/push-notification-ios";

dayjs.extend(utc)


export const MapComponent: FC = () => {
    const queryClient = useQueryClient();

    const userCreate = useMutation({ mutationFn: (newUser: UserInfo) => UserService.upsertUserInfo(newUser) });
    const userEnableNotifications = useMutation({ mutationFn: (body: { userUid: string, token: string }) => UserService.userEnableNotifications(body.userUid, body.token) });

    const userThumbs = useMutation({ mutationFn: (body: { userUid: string, bearUid: string, dir: "up" | "down" }) => BearService.thumbs(body.userUid, body.bearUid, body.dir) });
    const { data: bears } = useQuery({ queryKey: ["bears-list"], queryFn: () => BearService.list() })
    const createBear = useMutation({ mutationFn: (bear: CreateBearDto) => BearService.create(bear) });
    const mapRef = useRef<MapView>(null);
    const markerCallout = useRef<MapCallout>(null);
    const mapMaker = useRef<MapMarker>(null);

    const [userUid, setUserUid] = useState<string | undefined>(undefined);

    const [zoom, setZoom] = useState<number>(8);
    const [modalVisible, setModalVisible] = useState(false);
    const [allBears, setAllBears] = useState<BearDto[]>([]);

    const MAX_ZOOM_LEVEL = 20;
    const MIN_ZOOM_LEVEL = 5;

    const [selectedRegion, setSelectedRegion] = useState<Region>({
        latitude: 45.9432,
        longitude: 24.9668,
        latitudeDelta: 6,
        longitudeDelta: 6,
    });

    // store user info
    useEffect(() => {
        (async () => {
            try {
                let deviceId = await DeviceInfo.getDeviceToken();
                const res = await userCreate.mutateAsync({ deviceId: deviceId });
                setUserUid(res.response);
            } catch (e) {
                if ((e as Error).message === "Device check is only available for physical devices") {
                    let deviceId = "DEVELOPMENT-DEVICE";
                    const res = await userCreate.mutateAsync({ deviceId: deviceId });
                    setUserUid(res.response);
                }
            }
        })();
    }, [])

    useEffect(() => {
        if (!bears) return;
        setAllBears(bears);
    }, [bears]);

    useEffect(() => {
        PushNotificationIOS.addEventListener("register", onRegisterForNotifications);
        PushNotificationIOS.addEventListener("registrationError", onRegistrationError);
        return () => {
            PushNotificationIOS.removeEventListener("register");
            PushNotificationIOS.removeEventListener("registrationError");
        };
    });

    const onRegisterForNotifications = async (deviceToken: string) => {
        if (!userUid) return;
        await userEnableNotifications.mutateAsync({ token: deviceToken, userUid: userUid })
    };
    const onRegistrationError = (error: {
        message: string;
        code: number;
        details: any;
    }) => {
        Alert.alert(error.code.toString(), `${error.message}. ${JSON.stringify(error.details)}`);
    };

    const getLatLongDelta = (zoom: number, latitude: number): number[] => {
        const LONGITUDE_DELTA = Math.exp(Math.log(360) - zoom * Math.LN2);
        const ONE_LATITUDE_DEGREE_IN_METERS = 111.32 * 1000;
        const accurateRegion =
            LONGITUDE_DELTA *
            (ONE_LATITUDE_DEGREE_IN_METERS * Math.cos(latitude * (Math.PI / 180)));
        const LATITUDE_DELTA = accurateRegion / ONE_LATITUDE_DEGREE_IN_METERS;

        return [LONGITUDE_DELTA, LATITUDE_DELTA];
    };

    const calcCurrentZoomLevel = (longitudeDelta: number) => Math.round(
        Math.log(360 / longitudeDelta) / Math.LN2
    );

    const onThumbs = async (bearUid: string, dir: "up" | "down") => {
        if (!userUid) return;
        const res = await userThumbs.mutateAsync({ userUid: userUid, bearUid: bearUid, dir: dir });
        if (res.success) {
            queryClient.invalidateQueries({ queryKey: ["bears-list"] });
        } else {
            Alert.alert("A aparut o problema", res.message);
        }
    };

    const handleZoom = (isZoomIn = false) => {
        let currentZoomLevel = calcCurrentZoomLevel(selectedRegion.longitudeDelta);
        // if zoomlevel set to max value and user click on minus icon, first decrement the level before checking threshold value
        if (!isZoomIn && currentZoomLevel === MAX_ZOOM_LEVEL) {
            currentZoomLevel -= 1;
        }
        // if zoomlevel set to min value and user click on plus icon, first increment the level before checking threshold value
        else if (isZoomIn && currentZoomLevel === MIN_ZOOM_LEVEL) {
            currentZoomLevel += 1;
        }
        if (
            currentZoomLevel >= MAX_ZOOM_LEVEL ||
            currentZoomLevel <= MIN_ZOOM_LEVEL
        ) {
            return;
        }

        currentZoomLevel = isZoomIn ? currentZoomLevel + 1 : currentZoomLevel - 1;
        const zoomedInRegion = {
            ...selectedRegion,
            latitudeDelta: getLatLongDelta(
                currentZoomLevel,
                selectedRegion.latitude
            )[1],
            longitudeDelta: getLatLongDelta(
                currentZoomLevel,
                selectedRegion.latitude
            )[0]
        };

        setSelectedRegion(zoomedInRegion);
        setZoom(currentZoomLevel);
        mapRef?.current?.animateToRegion(zoomedInRegion, 100);
    };

    const renderMarkerView = (bear: BearDto): JSX.Element => {
        return <View style={{ padding: 10, maxWidth: Dimensions.get('window').width - 40 }}>
            <TouchableOpacity onPress={() => {
                mapMaker.current?.hideCallout();
            }} style={{ position: "absolute", right: 0, top: 0 }}>
                <Image style={{ width: 30, height: 30 }} source={require("../../assets/icons/close.png")}></Image>
            </TouchableOpacity>
            <Text style={{ fontWeight: "bold", marginBottom: 10, marginRight: 20 }}>{bear.description}</Text>
            <Text style={{ marginBottom: 10 }}>{"Vazut la: " + dayjs(bear.spottedAt).utc(true).local().format("DD/MM/YYYY HH:mm")}</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-evenly", width: "100%" }}>
                <TouchableOpacity style={{ flexDirection: "row", alignItems: "center" }} onPress={async () => await onThumbs(bear.uid, "down")}>
                    <Image style={{ width: 30, height: 30 }} source={require("../../assets/icons/thumbs-down.png")}></Image>
                    <Text>{bear.votes.down}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ flexDirection: "row", alignItems: "center" }} onPress={async () => await onThumbs(bear.uid, "up")}>
                    <Image style={{ width: 30, height: 30 }} source={require("../../assets/icons/thumbs-up.png")}></Image>
                    <Text>{bear.votes.up}</Text>
                </TouchableOpacity>
            </View>
        </View>;
    }

    return (
        <View style={{ flexDirection: "column" }}>
            <View style={[styles.mapContainer, { height: '100%' }]}>
                <MapView
                    ref={mapRef}
                    initialRegion={selectedRegion}
                    style={styles.map}
                    mapType="terrain"
                    showsPointsOfInterest={true}
                    showsBuildings={false}
                    onRegionChange={(region) => setSelectedRegion(region)}
                >
                    {allBears.map(m => <Marker
                        ref={mapMaker}
                        key={m.uid}
                        coordinate={{ latitude: m.location.lat, longitude: m.location.lng }}
                        image={{ uri: 'bear-pin' }}
                        centerOffset={{ x: 0.0, y: -21.5 }}
                    >
                        <Callout ref={markerCallout}>
                            {renderMarkerView(m)}
                        </Callout>
                    </Marker>)}
                </MapView>
                {/* <View style={{ flexDirection: "row", margin: 10 }}>
                    <TouchableOpacity onPress={() => handleZoom(true)} style={{ backgroundColor: "#f3f6f9", width: 30, height: 30, justifyContent: "center", alignItems: "center", marginRight: 10 }}><Text style={{ color: "gray", fontSize: 20 }}>+</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => handleZoom()} style={{ backgroundColor: "#f3f6f9", width: 30, height: 30, justifyContent: "center", alignItems: "center" }}><Text style={{ color: "gray", fontSize: 20 }}>-</Text></TouchableOpacity>
                </View> */}
            </View>

            <AddBearModal userUid={userUid} visible={modalVisible} onSave={async (newBear) => {
                try {
                    const res = await createBear.mutateAsync(newBear);
                    setAllBears(prev => [...prev, res]);
                } catch (e) {
                    Alert.alert("An error occured", (e as Error).message);
                }

            }} onClose={() => setModalVisible(false)} selectedRegion={selectedRegion} />

            <View style={{ width: "100%", alignItems: "center" }}>
                <TouchableOpacity onPress={async () => {
                    await PushNotificationIOS.requestPermissions();
                }} style={{ marginBottom: 50, width: Dimensions.get('window').width - 40, borderRadius: 7, backgroundColor: "#ff3333", paddingVertical: 10, position: "absolute", bottom: 50 }}>
                    <Text style={{ textAlign: "center", color: "#ffffff", fontSize: 17, fontWeight: "normal" }}>Notifica</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setModalVisible(true)} style={{ marginBottom: 50, width: Dimensions.get('window').width - 40, borderRadius: 7, backgroundColor: "#ff3333", paddingVertical: 10, position: "absolute", bottom: 0 }}>
                    <Text style={{ textAlign: "center", color: "#ffffff", fontSize: 17, fontWeight: "normal" }}>+ Adauga</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
};

const styles = StyleSheet.create({
    mapContainer: {
        width: 400,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    }
});