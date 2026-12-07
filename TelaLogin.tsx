import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, } from "react-native";
import { Feather } from "@expo/vector-icons";

type Props = {
    aoEntrar: (email: string, senha: string) => Promise<void>;
    aoEsquecerSenha: (email: string) => Promise<void>;
    aoCadastrar: () => void;
};

export default function TelaLogin({ aoEntrar, aoCadastrar, aoEsquecerSenha }: Props) {
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [carregando, setCarregando] = useState(false);

    function entrar() {
        if (!email.trim() || !senha) {
            Alert.alert("Faltam dados", "Informe seu e-mail e sua senha para continuar.");
            return;
        }
        setCarregando(true);
        aoEntrar(email.trim(), senha).catch((erro: Error) => Alert.alert("Não foi possível entrar", erro.message)).finally(() => setCarregando(false));
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View pointerEvents="none" style={[styles.background, { backgroundImage: "linear-gradient(145deg, #edf2ff 0%, #f7effb 42%, #f7f8fa 78%)" } as never]} />
            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" bounces={false}>
                    <View style={styles.content}>
                        <Text style={styles.brand}>CRUZEIRO DO SUL 4.0</Text>
                        <View style={styles.form}>
                            <Text style={styles.label}>E-mail</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="seu.email@exemplo.com"
                                placeholderTextColor="#666b73"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                autoCorrect={false}
                                textContentType="emailAddress"
                                value={email}
                                onChangeText={setEmail}
                                returnKeyType="next"
                            />
                            <Text style={[styles.label, styles.passwordLabel]}>Senha</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Digite sua senha"
                                placeholderTextColor="#666b73"
                                secureTextEntry
                                textContentType="password"
                                value={senha}
                                onChangeText={setSenha}
                                onSubmitEditing={entrar}
                                returnKeyType="go"
                            />

                            <TouchableOpacity
                                style={styles.forgot}
                                accessibilityRole="button"
                                onPress={() => {
                                    if (!email.trim()) return Alert.alert("Informe seu e-mail", "Digite seu e-mail para receber o link de recuperação.");
                                    aoEsquecerSenha(email.trim()).then(() => Alert.alert("Confira seu e-mail", "Enviamos as instruções para redefinir sua senha.")).catch((erro: Error) => Alert.alert("Erro", erro.message));
                                }}
                            >
                                <Text style={styles.link}>Esqueci minha senha</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.primaryButton} onPress={entrar} disabled={carregando} accessibilityRole="button">
                                <Text style={styles.buttonText}>{carregando ? "Entrando..." : "Entrar"}</Text>
                                <Feather name="arrow-right" size={22} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Ainda não tem conta?</Text>
                            <TouchableOpacity onPress={aoCadastrar} accessibilityRole="button" hitSlop={8}>
                                <Text style={styles.link}>Criar conta</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#edf3fd" 
    },
    flex: { 
        flex: 1 
    },
    background: StyleSheet.absoluteFill,scroll: {
        flexGrow: 1 
        },
    content: {
        flexGrow: 1, 
        paddingHorizontal: 25,
        paddingTop: 64, 
        paddingBottom: 34 
    },
    brand: {
        color: "#061f40", 
        fontSize: 30, 
        lineHeight: 38, 
        fontWeight: "900", 
        letterSpacing: -1.1, 
        marginBottom: 0 
    },
    form: { 
        marginTop: "auto", 
        marginBottom: "auto", 
        paddingTop: 76 
    },
    label: { 
        color: "#202124", 
        fontSize: 15, 
        lineHeight: 20, 
        fontWeight: "600", 
        marginBottom: 6 
    },
    passwordLabel: { 
        marginTop: 20 
    },
    input: {
        height: 63,
        borderRadius: 16,
        borderWidth: 1.2,
        borderColor: "#c6cbd5",
        backgroundColor: "#fff",
        paddingHorizontal: 20,
        color: "#25272b",
        fontSize: 17,
    },
    forgot: { 
        alignSelf: "flex-end", 
        paddingVertical: 18 
    },
    link: { 
        color: "#8737d7", 
        fontWeight: "700", 
        fontSize: 15 
    },
    primaryButton: {
        height: 70,
        borderRadius: 40,
        backgroundColor: "#063a70",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
        gap: 12,
        shadowColor: "#7735a8",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 6,
    },
    buttonText: { 
        color: "#fff", 
        fontWeight: "800", 
        fontSize: 20 
    },
    footer: { 
        alignItems: "center", 
        gap: 7, marginTop: 30 
    },
    footerText: { 
        color: "#565b64", 
        fontSize: 17 
    },
});
