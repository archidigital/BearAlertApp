import { FC, useEffect, useRef, useState } from "react";
import { Dimensions, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CreateBearDto } from "../../business/DTO/bear/bear.dto";
import MapView, { LatLng, Region } from "react-native-maps";
import RNDateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import dayjs from "dayjs";
import { Asset, launchImageLibrary } from "react-native-image-picker";

import { usePermissions } from "../../hooks/usePermissions";
import { MapHelper } from "../../helpers/map.helper";


export type ModalProps = {
    visible: boolean;
    onClose(): void;
    onSave(newBear: CreateBearDto, bearImageSource?: Asset): Promise<void>;
    selectedRegion: Region;
};

export const AddBearModal: FC<ModalProps> = (props) => {
    const { currentLocation, getCurrentLocation } = usePermissions();
    const mapRef = useRef<MapView>(null);
    const [description, setDescription] = useState<string>("");
    const [date, setDate] = useState<Date>(new Date());

    const [markerCoordinate, setMarkerCoordinate] = useState<LatLng>({
        latitude: props.selectedRegion.latitude,
        longitude: props.selectedRegion.longitude,
    });

    const [bearImageSource, setBearImageSource] = useState<Asset | undefined>(undefined);

    useEffect(() => {
        if (!currentLocation) return;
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


    const onSave = async (): Promise<void> => {
        if (!markerCoordinate) return;

        const newBear: CreateBearDto = {
            description: description,
            location: {
                lat: markerCoordinate.latitude,
                lng: markerCoordinate.longitude
            },
            dateTime: date.getTime(),
            hasSource: bearImageSource != null
        };

        await props.onSave(newBear, bearImageSource);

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
            onDismiss={() => {
                setBearImageSource(undefined);
            }}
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
                            style={{ padding: 20, backgroundColor: "#FFF", borderRadius: 10, fontSize: 18 }}
                            placeholder="Urs vazut pe Transfagarasan, zona Vidraru"
                            maxLength={5000}
                            autoCorrect={false}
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
                            onRegionChangeComplete={(region) => {
                                setMarkerCoordinate({
                                    latitude: region.latitude,
                                    longitude: region.longitude
                                })
                            }}
                        >
                        </MapView>
                        <View style={{
                            left: '50%',
                            marginLeft: -31 / 2,
                            marginTop: -43,
                            position: 'absolute',
                            top: '50%'
                        }}>
                            <Image style={{
                                width: 31,
                                height: 43,
                            }} source={require("../../assets/icons/bear-pin-small-v2.png")} />
                        </View>
                        <TouchableOpacity
                            onPress={() => getCurrentLocation()}
                            style={{ position: "absolute", bottom: 10, right: 10, padding: 5, backgroundColor: "#FFF", borderRadius: 7 }}>
                            <Image tintColor="#007AFF" style={{ width: 30, height: 30 }} source={require("../../assets/icons/geolocation.png")}></Image>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity onPress={async () => {
                        const response = await launchImageLibrary({
                            presentationStyle: "formSheet",
                            mediaType: "photo",
                            selectionLimit: 1,
                            quality: 0.5
                        });
                        if (response.assets?.length) {
                            for (const asset of response.assets) {
                                // save locally
                                setBearImageSource(asset);
                            }
                        }

                    }} style={{ width: Dimensions.get('window').width - 40, borderRadius: 7, backgroundColor: "#FFF", paddingVertical: 10, marginTop: 20 }}>
                        <Text style={{ textAlign: "center", color: "#007AFF", fontSize: 17, fontWeight: "normal" }}>(optional) Adauga sursa</Text>
                        {bearImageSource != null && <Text style={{ textAlign: "center", color: "#777777", fontSize: 14, fontWeight: "normal", marginTop: 5 }}>{bearImageSource?.fileName}</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity disabled={isSaveDisabled()} onPress={() => onSave()} style={{ width: Dimensions.get('window').width - 40, borderRadius: 7, backgroundColor: "#FF3333", paddingVertical: 10, marginTop: 20 }}>
                        <Text style={{ textAlign: "center", color: isSaveDisabled() ? "#cacaca" : "#ffffff", fontSize: 17, fontWeight: "normal" }}>Salveaza</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </Modal>
    );
};


const styles = StyleSheet.create({
    centeredView: {
        minHeight: "100%",
        justifyContent: 'flex-end',
        alignItems: 'center',
        backgroundColor: "#F2F2F2",
        position: "relative"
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
        height: 300,
        width: 400,
        justifyContent: 'flex-end',
        alignItems: 'flex-end',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    }
});