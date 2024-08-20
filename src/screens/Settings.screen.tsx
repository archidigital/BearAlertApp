import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FC, useEffect, useState } from "react";
import { Alert, Dimensions, Keyboard, SafeAreaView, Switch, Text, TextInput, TouchableOpacity, View } from "react-native";
import { UserService } from "../services/User.service";
import { useKeyboardHeight } from "../hooks/useKeyboardHeight";
import { usePermissions } from "../hooks/usePermissions";
import PushNotificationIOS from "@react-native-community/push-notification-ios";

export const SettingsScreen: FC<{ userUid?: string }> = (props) => {
    const queryClient = useQueryClient();

    const keyboardHeight = useKeyboardHeight();

    const userEnableNotifications = useMutation({ mutationFn: (body: { userUid: string, token: string }) => UserService.userEnableNotifications(body.userUid, body.token) });
    const userDisableNotifications = useMutation({ mutationFn: (body: { userUid: string }) => UserService.userDisableNotifications(body.userUid) });
    const userUpdateSettings = useMutation({ mutationFn: (body: { userUid: string, radius: number }) => UserService.userUpdateSettings(body.userUid, body.radius) });


    const { data: userInfo } = useQuery({
        queryKey: ["user-info", props.userUid], queryFn: () => {
            if (!props.userUid) return;
            return UserService.getUserInfo(props.userUid);
        }, enabled: !!props.userUid
    });

    const [radius, setRadius] = useState<string>("1000");

    const { locationEnabled, notificationsEnabled, requestLocationPermission, requestNotificationPermission, deviceToken } = usePermissions();

    useEffect(() => {
        if (!userInfo) return;
        setRadius(userInfo.radius.toString());
    }, [userInfo]);

    // store device notification token
    useEffect(() => {
        if (!deviceToken) return;
        if (!notificationsEnabled) return;
        if (!props.userUid) return;
        (async () => {
            await userEnableNotifications.mutateAsync({ token: deviceToken, userUid: props.userUid! });
            queryClient.invalidateQueries({ queryKey: ["user-info"] });
        })();
    }, [deviceToken, props.userUid, notificationsEnabled]);

    // handle notifications disabled via settings
    useEffect(() => {
        if (!userInfo) return;
        if (!props.userUid) return;

        (async () => {
            if (notificationsEnabled == false && userInfo.alertsEnabled == true) {
                await userDisableNotifications.mutateAsync({ userUid: props.userUid! });
            }
        })();

    }, [props.userUid, notificationsEnabled, userInfo]);

    const toggleNotificationSwitch = async (toggled: boolean): Promise<void> => {
        if (toggled === false) {
            // disable
            // PushNotificationIOS.abandonPermissions();
        } else {
            requestNotificationPermission();
        }
    };

    const toggleLocationSwitch = async (toggled: boolean): Promise<void> => {
        if (toggled === false) {
            // disable
        } else {
            await requestLocationPermission();
        }
    };

    return (<SafeAreaView style={{ justifyContent: "space-between" }}>
        <View style={{ padding: 20, height: "100%" }}>
            <Text style={{ fontSize: 34, fontWeight: "bold", marginBottom: 10 }}>Notificari</Text>
            <Text style={{ fontSize: 17, marginBottom: 20 }}>Activeaza notificarile ca sa primesti alerte cand un urs este in preajma.</Text>
            <View style={{ backgroundColor: "#FFF", paddingVertical: 5, paddingHorizontal: 10, borderRadius: 7 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontSize: 17 }}>Notificari activate:</Text>
                    <Switch
                        thumbColor={notificationsEnabled ? '#fff' : '#fff'}
                        ios_backgroundColor="#dadada"
                        onValueChange={async (toggled) => await toggleNotificationSwitch(toggled)}
                        value={notificationsEnabled}
                        disabled={notificationsEnabled}
                    />
                </View>
                {notificationsEnabled && (
                    <View style={{ borderTopWidth: 1, borderTopColor: "#dadada", marginTop: 10 }}>
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" }}>
                            <Text style={{ fontSize: 17, marginTop: 10 }}>Raza (metri):</Text>
                            <TextInput
                                style={{ fontSize: 17, borderRadius: 10 }}
                                placeholder="1000"
                                keyboardType="number-pad"
                                value={radius}
                                onChangeText={(text) => setRadius(text)}
                            >
                            </TextInput>
                        </View>
                    </View>
                )}
            </View>

            <Text style={{ fontSize: 17, marginVertical: 20 }}>Este necesara deasemenea locatia dispozitivului.</Text>
            <View style={{ backgroundColor: "#FFF", paddingVertical: 5, paddingHorizontal: 10, borderRadius: 7 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={{ fontSize: 17 }}>Locatia activata:</Text>
                    <Switch
                        thumbColor={locationEnabled ? '#fff' : '#fff'}
                        ios_backgroundColor="#dadada"
                        onValueChange={async (toggled) => await toggleLocationSwitch(toggled)}
                        value={locationEnabled}
                        disabled={locationEnabled}
                    />
                </View>
            </View>

            {parseInt(radius) !== userInfo?.radius && (
                <TouchableOpacity onPress={async () => {
                    if (!props.userUid) return;
                    const res = await userUpdateSettings.mutateAsync({ userUid: props.userUid, radius: parseInt(radius) });
                    if (!res.success) {
                        Alert.alert("A aparut o problema", res.errorList?.join(","));
                    } else {
                        Keyboard.dismiss();
                        queryClient.invalidateQueries({ queryKey: ["user-info"] });
                    }
                }} style={{ width: Dimensions.get('window').width - 40, borderRadius: 7, backgroundColor: "#ff3333", paddingVertical: 10, position: "absolute", bottom: keyboardHeight, alignSelf: 'center' }}>
                    <Text style={{ textAlign: "center", color: "#ffffff", fontSize: 17, fontWeight: "normal" }}>Salveaza modificarile</Text>
                </TouchableOpacity>
            )}
        </View>
    </SafeAreaView>)
};