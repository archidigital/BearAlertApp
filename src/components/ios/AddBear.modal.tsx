import { FC, useRef, useState } from "react";
import { Modal, Pressable, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CreateBearDto } from "../../business/DTO/bear/bear.dto";
import MapView, { LatLng, Marker, Region } from "react-native-maps";
import RNDateTimePicker, { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import dayjs from "dayjs";


export type ModalProps = {
    visible: boolean;
    onClose(): void;
    onSave(newBear: CreateBearDto): Promise<void>;
    selectedRegion: Region;
};

export const AddBearModal: FC<ModalProps> = (props) => {
    const mapRef = useRef<MapView>(null);
    const [description, setDescription] = useState<string>("");
    const [date, setDate] = useState<Date>(new Date());

    const [markerCoordinate, setMarkerCoordinate] = useState<LatLng>({
        latitude: props.selectedRegion.latitude,
        longitude: props.selectedRegion.longitude
    });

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
        const newBear: CreateBearDto = {
            description: description,
            location: {
                lat: markerCoordinate.latitude,
                lng: markerCoordinate.longitude
            },
            dateTime: date.getTime()
        };

        await props.onSave(newBear);
        props.onClose();
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={props.visible}
            collapsable
            onRequestClose={() => {
                props.onClose();
            }}>
            <SafeAreaView style={styles.centeredView}>
                <View style={[styles.modalView]}>
                    <Pressable
                        style={{ position: "absolute", right: 0, padding: 10 }}
                        onPress={() => props.onClose()}>
                        <Text style={styles.textStyle}>X</Text>
                    </Pressable>

                    <Text style={styles.modalText}>Raporteaza o noua intalnire cu un urs</Text>
                    <View>
                        <TextInput onChangeText={(text) => setDescription(text)} style={{ padding: 20, borderWidth: 1, borderColor: "#f9f6f3" }} placeholder="Urs vazut pe Jepii mici" />
                        <RNDateTimePicker style={{ marginTop: 10, marginLeft: -10, alignSelf: "flex-start" }} mode={"datetime"} value={date} onChange={(event, date) => onChangeDate(event, date)} minimumDate={dayjs().subtract(1, "day").toDate()} maximumDate={new Date()} />
                    </View>
                    <TouchableOpacity onPress={() => onSave()} style={{ marginVertical: 10, backgroundColor: "#f3f3f3", paddingVertical: 10 }}><Text style={{ textAlign: "center", color: "#000" }}>Adauga</Text></TouchableOpacity>

                    <View style={[styles.mapContainer, { width: "100%" }]}>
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
                            />
                        </MapView>
                    </View>
                </View>
            </SafeAreaView>
        </Modal>
    );
};


const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    modalView: {
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        // alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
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
    modalText: {
        marginBottom: 15,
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