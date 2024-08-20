import { FC, useEffect, useRef, useState } from "react";
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CreateBearDto } from "../../business/DTO/bear/bear.dto";
import MapView, { LatLng, Marker, Region } from "react-native-maps";
import RNDateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { usePermissions } from "../../hooks/usePermissions";
import { MapHelper } from "../../helpers/map.helper";


export type ModalProps = {
    userUid?: string;
    visible: boolean;
    onClose(): void;
    onSave(newBear: CreateBearDto): Promise<void>;
    selectedRegion: Region;
};

export const AddBearModal: FC<ModalProps> = (props) => {
    const { currentLocation, getCurrentLocation } = usePermissions();
    const mapRef = useRef<MapView>(null);
    const [description, setDescription] = useState<string>("");
    const [date, setDate] = useState<Date>(new Date());

    const [markerCoordinate, setMarkerCoordinate] = useState<LatLng>({
        latitude: props.selectedRegion.latitude,
        longitude: props.selectedRegion.longitude
    });

    useEffect(() => {
        if (!currentLocation) return;
        setMarkerCoordinate({
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
        });

        const desiredZoomLevel = 16;

        const zoomedInRegion: Region = {
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
            latitudeDelta: MapHelper.getLatLongDelta(
                desiredZoomLevel,
                currentLocation.coords.latitude
            )[1],
            longitudeDelta: MapHelper.getLatLongDelta(
                desiredZoomLevel,
                currentLocation.coords.latitude
            )[0]
        };

        mapRef?.current?.animateToRegion(zoomedInRegion, 200);
    }, [currentLocation]);

    const onChangeDate = (event: DateTimePickerEvent, date?: Date) => {
        const {
            type,
            nativeEvent: { timestamp, utcOffset },
        } = event;
        if (type === "set") {
            setDate(new Date(timestamp));
        }
    };


    const onSave = async () => {
        if (!props.userUid) return;

        const newBear: CreateBearDto = {
            description: description,
            location: {
                lat: markerCoordinate.latitude,
                lng: markerCoordinate.longitude
            },
            dateTime: date.getTime(),
            userUid: props.userUid
        };

        await props.onSave(newBear);
        props.onClose();
    };

    const isSaveDisabled = (): boolean => {
        if (!description.length) return true;
        return false;
    };

    return (
        <Modal
            animationType="slide"
            presentationStyle="formSheet"
            visible={props.visible}
            collapsable
            onRequestClose={() => {
                props.onClose();
            }}>
            <ScrollView contentContainerStyle={styles.centeredView}>
                <View style={[styles.modalView]}>
                    <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
                        <TouchableOpacity onPress={() => props.onClose()}><Text style={{
                            color: "#007AFF",
                            textAlign: 'center',
                            fontSize: 17,
                            fontWeight: "medium"
                        }}>Inchide</Text></TouchableOpacity>
                    </View>
                    <Text style={[{ fontSize: 34, fontWeight: "bold" }]}>Eveniment nou</Text>

                    <View style={{ marginTop: 20 }}>
                        <TextInput
                            onChangeText={(text) => setDescription(text)}
                            style={{ padding: 20, backgroundColor: "#FFF", borderRadius: 10 }}
                            placeholder="Urs vazut pe Jepii mici"
                            maxLength={5000}
                        />
                    </View>
                    <View style={{ backgroundColor: "#FFF", marginTop: 10, paddingVertical: 10, paddingHorizontal: 20, flexDirection: "row", justifyContent: "space-between", alignItems: 'center', borderRadius: 10 }}>
                        <Text style={{ fontSize: 18 }}>Vazut la</Text>
                        <RNDateTimePicker style={{ marginLeft: -10, alignSelf: "flex-start" }} mode={"datetime"} value={date} onChange={(event, date) => onChangeDate(event, date)} minimumDate={dayjs().subtract(1, "day").toDate()} maximumDate={new Date()} />
                    </View>

                    <View style={[styles.mapContainer, { width: "100%", marginTop: 10, position: "relative" }]}>
                        <MapView
                            ref={mapRef}
                            initialRegion={props.selectedRegion}
                            style={styles.map}
                            mapType="terrain"
                            showsPointsOfInterest={true}
                            showsBuildings={false}
                            onLongPress={(e) => setMarkerCoordinate(e.nativeEvent.coordinate)}
                        >
                            <Marker
                                coordinate={markerCoordinate}
                                onDragEnd={(e) => { setMarkerCoordinate(e.nativeEvent.coordinate) }}
                                draggable={true}
                                image={{ uri: 'bear-pin' }}
                                centerOffset={{ x: 0.0, y: -21.5 }}
                            />
                        </MapView>
                        <TouchableOpacity
                            onPress={() => getCurrentLocation()}
                            style={{ position: "absolute", bottom: 10, right: 10, padding: 5, backgroundColor: "#FFF", borderRadius: 7 }}>
                            <Image tintColor="#007AFF" style={{ width: 30, height: 30 }} source={require("../../assets/icons/geolocation.png")}></Image>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
            <View style={{ position: "absolute", bottom: 50, width: "100%", alignItems: "center" }}>
                <TouchableOpacity disabled={isSaveDisabled()} onPress={() => onSave()} style={{ width: Dimensions.get('window').width - 40, borderRadius: 7, backgroundColor: "#FF3333", paddingVertical: 10 }}>
                    <Text style={{ textAlign: "center", color: isSaveDisabled() ? "#cacaca" : "#ffffff", fontSize: 17, fontWeight: "normal" }}>Salveaza</Text>
                </TouchableOpacity>
            </View>
        </Modal>
    );
};


const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: "#F2F2F2",
    },
    modalView: {
        padding: 20,
        width: "100%",
        height: "100%"
    },
    buttonOpen: {
        backgroundColor: '#ff3333',
    },
    textStyle: {
        color: '#000',
        fontWeight: 'bold',
        textAlign: 'center',
    },

    mapContainer: {
        height: 400,
        width: 400,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    }
});