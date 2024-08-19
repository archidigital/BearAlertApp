import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FC, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Alert, Dimensions, Image, FlatList } from "react-native";
import MapView, { Callout, MapCallout, MapMarker, Marker, Region } from "react-native-maps";
import { BearService } from "../../services/Bear.service";
import { AddBearModal } from "./AddBear.modal";
import { BearDto, CreateBearDto } from "../../business/DTO/bear/bear.dto";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc)


export const MapComponent: FC<{ userUid?: string }> = (props) => {
    const queryClient = useQueryClient();

    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [selectedFilter, setSelectedFilter] = useState<string>("Ultima saptamana");

    const userThumbs = useMutation({ mutationFn: (body: { userUid: string, bearUid: string, dir: "up" | "down" }) => BearService.thumbs(body.userUid, body.bearUid, body.dir) });
    const { data: bears } = useQuery({ queryKey: ["bears-list", selectedFilter], queryFn: () => BearService.list(selectedFilter) })
    const createBear = useMutation({ mutationFn: (bear: CreateBearDto) => BearService.create(bear) });
    const mapRef = useRef<MapView>(null);
    const markerCallout = useRef<MapCallout>(null);
    const mapMaker = useRef<MapMarker>(null);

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



    const FilterOptions = [
        {
            id: "1",
            title: "Astazi",
        },
        {
            id: "2",
            title: "Ultima saptamana",
        },
        {
            id: "3",
            title: "Ultimele 2 saptamani",
        },
        {
            id: "4",
            title: "Ultima luna",
        },
        {
            id: "5",
            title: "Ultimele 3 luni",
        },
    ];


    useEffect(() => {
        if (!bears) return;
        setAllBears(bears);
    }, [bears]);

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
        if (!props.userUid) return;
        const res = await userThumbs.mutateAsync({ userUid: props.userUid, bearUid: bearUid, dir: dir });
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
        return <View style={{ padding: 10, maxWidth: Dimensions.get("window").width - 40 }}>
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

    type ItemProps = { title: string };


    const Item = ({ title }: ItemProps) => (
        <TouchableOpacity onPress={() => {
            setSelectedFilter(title);
            setIsFilterOpen(false);
        }} style={{
            borderTopWidth: 1,
            borderTopColor: "#dadada",
            paddingVertical: 7,
            paddingHorizontal: 15,
            flexDirection: "row",
            alignItems: "center"
        }}>
            {title === selectedFilter && <Image style={{ width: 12, height: 12, marginRight: 10 }} source={require("../../assets/icons/checked.png")}></Image>}
            <Text>{title}</Text>
        </TouchableOpacity>
    );


    return (
        <View style={{ flexDirection: "column" }}>
            <View style={[styles.mapContainer, { height: "100%" }]}>
                <MapView
                    ref={mapRef}
                    initialRegion={selectedRegion}
                    style={styles.map}
                    mapType="terrain"
                    showsPointsOfInterest={true}
                    showsBuildings={false}
                    onRegionChange={(region) => setSelectedRegion(region)}
                    onPress={() => {
                        setIsFilterOpen(false);
                    }}
                >
                    {allBears.map(m => <Marker
                        ref={mapMaker}
                        key={m.uid}
                        coordinate={{ latitude: m.location.lat, longitude: m.location.lng }}
                        image={{ uri: "bear-pin" }}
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

            <View style={{ position: "absolute", top: 60, right: 20, backgroundColor: "#FFF", borderRadius: 7 }}>
                <TouchableOpacity onPress={() => {
                    setIsFilterOpen(prev => !prev);
                }} style={{ paddingLeft: 15, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", justifyContent: "flex-end" }}>
                    <Text>{selectedFilter} ({bears?.length})</Text>
                    <Image style={{ width: 30, height: 30 }} source={require("../../assets/icons/dropdown.png")}></Image>
                </TouchableOpacity>
                {isFilterOpen && <FlatList
                    data={FilterOptions}
                    renderItem={({ item }) => <Item title={item.title} />}
                    keyExtractor={item => item.id}
                />}
            </View>

            <AddBearModal userUid={props.userUid} visible={modalVisible} onSave={async (newBear) => {
                try {
                    const res = await createBear.mutateAsync(newBear);
                    setAllBears(prev => [...prev, res]);
                } catch (e) {
                    Alert.alert("A aparut o problema", (e as Error).message);
                }

            }} onClose={() => setModalVisible(false)} selectedRegion={selectedRegion} />

            <View style={{ width: "100%", alignItems: "center" }}>
                <TouchableOpacity onPress={() => setModalVisible(true)} style={{ marginBottom: 20, width: Dimensions.get("window").width - 40, borderRadius: 7, backgroundColor: "#ff3333", paddingVertical: 10, position: "absolute", bottom: 0 }}>
                    <Text style={{ textAlign: "center", color: "#ffffff", fontSize: 17, fontWeight: "normal" }}>+ Adauga</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
};

const styles = StyleSheet.create({
    mapContainer: {
        justifyContent: "flex-end",
        alignItems: "flex-end",
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    }
});