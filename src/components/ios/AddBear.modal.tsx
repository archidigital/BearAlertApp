import { FC, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { CreateBearDto } from "../../business/DTO/bear/bear.dto";

export type ModalProps = {
    visible: boolean;
    onClose(): void;
    onSave(newBear: CreateBearDto): Promise<void>;
};

export const AddBearModal: FC<ModalProps> = (props) => {
    const [description, setDescription] = useState<string>("");

    const onSave = async () => {
        const newBear: CreateBearDto = {
            description: description,
            location: {
                lat: 45.9432,
                lng: 24.9668
            }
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
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <Pressable
                        style={{ position: "absolute", right: 0, padding: 10 }}
                        onPress={() => props.onClose()}>
                        <Text style={styles.textStyle}>X</Text>
                    </Pressable>

                    <Text style={styles.modalText}>Raporteaza o noua intalnire cu un urs</Text>
                    <View>
                        <TextInput onChangeText={(text) => setDescription(text)} style={{ padding: 20, borderWidth: 1, borderColor: "#f9f6f3" }} placeholder="Urs vazut pe Jepii mici" />
                    </View>
                    <TouchableOpacity onPress={() => onSave()} style={{ marginTop: 10, backgroundColor: "#f3f3f3", paddingVertical: 10 }}><Text style={{ textAlign: "center", color: "#000" }}>Adauga</Text></TouchableOpacity>

                </View>
            </View>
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
        minHeight: 500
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
    }
});