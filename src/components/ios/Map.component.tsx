import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FC, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Alert, Dimensions, Image, FlatList, ActivityIndicator } from "react-native";
import { Callout, MapMarker, Marker, Region } from "react-native-maps";
import MapView from "react-native-map-clustering";
import { BearService } from "../../services/Bear.service";
import { AddBearModal } from "./AddBear.modal";
import { BearDto, CreateBearDto } from "../../business/DTO/bear/bear.dto";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { FetchHelper } from "../../helpers/fetch.helper";
import { Asset } from "react-native-image-picker";

dayjs.extend(utc)

export const MapComponent: FC = () => {
    const queryClient = useQueryClient();

    const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);
    const [selectedFilter, setSelectedFilter] = useState<string>("Ultima saptamana");

    const [showBearImage, setShowBearImage] = useState<string | undefined>(undefined);

    const userThumbs = useMutation({ mutationFn: (body: { bearUid: string, dir: "up" | "down" }) => BearService.thumbs(body.bearUid, body.dir) });
    const { data: bears } = useQuery({ queryKey: ["bears-list", selectedFilter], queryFn: () => BearService.list(selectedFilter), enabled: FetchHelper.hasAuthToken })
    const { data: bearSourceImage, isFetching } = useQuery({
        queryKey: ["bear-image", showBearImage], queryFn: () => {
            if (!showBearImage) return;
            return BearService.getImage(showBearImage);
        }, enabled: FetchHelper.hasAuthToken && !!showBearImage
    })
    const createBear = useMutation({ mutationFn: (bear: CreateBearDto) => BearService.create(bear) });
    const storeBearImage = useMutation({ mutationFn: (body: { bearUid: string; image: Asset }) => BearService.storeImage(body) });
    const mapRef = useRef<MapView>(null);
    const mapMakers = useRef<MapMarker[]>([]);

    const [modalVisible, setModalVisible] = useState(false);
    const [allBears, setAllBears] = useState<BearDto[]>([]);

    const [selectedRegion, setSelectedRegion] = useState<Region>({
        latitude: 45.9432,
        longitude: 24.9668,
        latitudeDelta: 6,
        longitudeDelta: 6,
    });

    const [showAddedBy, setShowAddedBy] = useState<boolean>(false);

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

    const onThumbs = async (bearUid: string, dir: "up" | "down") => {
        const res = await userThumbs.mutateAsync({ bearUid: bearUid, dir: dir });
        if (res.success) {
            queryClient.invalidateQueries({ queryKey: ["bears-list"] });
        } else {
            Alert.alert("A aparut o problema", res.message);
        }
    };

    // const handleZoom = (isZoomIn: boolean) => {
    //     const zoomedInRegion = MapHelper.handleZoom(selectedRegion, isZoomIn);
    //     setSelectedRegion(zoomedInRegion);
    //     mapRef?.current?.animateToRegion(zoomedInRegion, 100);
    // };

    const renderMarkerView = (bear: BearDto, i: number): JSX.Element => {
        return <View style={{ padding: 20, width: 300, backgroundColor: "#FFF", borderRadius: 7 }}>
            <TouchableOpacity onPress={() => {
                mapMakers.current[i].hideCallout();
            }} style={{ position: "absolute", right: 10, top: 10 }}>
                <Image style={{ width: 30, height: 30 }} source={require("../../assets/icons/close.png")}></Image>
            </TouchableOpacity>
            <Text style={{ fontWeight: "bold", marginBottom: 10, marginRight: 20 }}>{bear.description}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
                <Text>{"Vazut la: " + dayjs(bear.spottedAt).utc().local().format("DD/MM/YYYY HH:mm")}</Text>
                <TouchableOpacity
                    onPress={() => setShowAddedBy(prev => !prev)}
                    style={{ marginLeft: 20, width: 20, height: 20, alignItems: "center", justifyContent: "center", borderWidth: 1, borderRadius: 10, borderColor: "#777777" }}>
                    <Text style={{ color: "#777777" }}>i</Text>
                </TouchableOpacity>
            </View>
            {showAddedBy && (
                <Text style={{ marginBottom: 10, color: "#777777" }}>Adaugat de: {bear.addedBy.name} (reputatie {bear.addedBy.reputation})</Text>
            )}
            {isFetching && <ActivityIndicator animating={true} color={"#000000"} />}
            {bear.hasSource && (
                <View style={{ marginBottom: 10 }}>
                    {bearSourceImage != null && (
                        <View style={{ width: '100%', minHeight: 200 }}>
                            <Image style={{ flex: 1, width: undefined, height: undefined, resizeMode: 'contain' }} source={{ uri: bearSourceImage }}></Image>
                        </View>
                    )}
                </View>
            )}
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
                    clusterColor="#a1785c"
                >
                    {allBears.map((m, i) => <Marker
                        ref={el => {
                            if (!el) return;
                            mapMakers.current[i] = el
                        }}
                        key={m.uid}
                        coordinate={{ latitude: m.location.lat, longitude: m.location.lng }}
                        image={{ uri: "bear-pin" }}
                        centerOffset={{ x: 0.0, y: -21.5 }}
                        tracksViewChanges={false}
                        tracksInfoWindowChanges={false}
                        // pointerEvents="none" // onPress not triggering anymore
                        onPress={() => {
                            mapMakers.current[i].showCallout();
                            if (m.hasSource) {
                                setShowBearImage(m.uid);
                            }
                        }}
                    >
                        <Callout tooltip>
                            {renderMarkerView(m, i)}
                        </Callout>
                    </Marker>)}
                </MapView>
                <View style={{ flexDirection: "row", margin: 10 }}>
                    {/* <TouchableOpacity onPress={() => handleZoom(true)} style={{ backgroundColor: "#f3f6f9", width: 30, height: 30, justifyContent: "center", alignItems: "center", marginRight: 10 }}><Text style={{ color: "gray", fontSize: 20 }}>+</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => handleZoom(false)} style={{ backgroundColor: "#f3f6f9", width: 30, height: 30, justifyContent: "center", alignItems: "center" }}><Text style={{ color: "gray", fontSize: 20 }}>-</Text></TouchableOpacity> */}
                </View>
            </View>

            <View style={{ position: "absolute", top: 60, right: 20, backgroundColor: "#FFF", borderRadius: 7, borderWidth: 1, borderColor: "#F1F1F1" }}>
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

            <AddBearModal visible={modalVisible} onSave={async (newBear, image) => {
                try {
                    const res = await createBear.mutateAsync(newBear);
                    if (image != null) {
                        await storeBearImage.mutateAsync({
                            bearUid: res.uid,
                            image: image
                        })
                    }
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