import React, { useEffect, useState } from 'react';
import '@/global.css';
import {
 Button, View, Alert } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

import {
  GoogleSignin,
  GoogleSigninButton,
  isErrorWithCode,
  isSuccessResponse,
  SignInResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { GluestackUIProvider } from "@gluestack-ui/themed";
import { config } from './components/ui/gluestack-ui-provider/config';

// WebBrowser.maybeCompleteAuthSession();

// // const discovery = {
// //   authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
// //   // O endpoint para buscar informações sobre o token (não é usado neste fluxo, mas é bom ter)
// //   // tokenEndpoint: 'https://oauth2.googleapis.com/token',
// // };

  const clientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID; 
  const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID;

  GoogleSignin.configure({
    webClientId: clientId
  });


export default function App() {

  const [state, setState] = useState<SignInResponse| null>(null)
//   const discovery = {
//   authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
//   tokenEndpoint: "https://oauth2.googleapis.com/token",
//   revocationEndpoint: "https://accounts.google.com/o/oauth2/revoke",
// };


//   const [request, response, promptAsync] = AuthSession.useAuthRequest(
//     {
//       clientId,
//       redirectUri: AuthSession.makeRedirectUri(),
//       scopes: ['openid', 'email', 'profile'],

//     },
//     discovery
//   );

  useEffect(() => {
    console.log(state);
    if (state?.type === 'success') {
      // 🚨 MUDANÇA CRUCIAL: Pegamos o id_token
      const idToken = state.data.idToken; 

      if (!idToken) {
          Alert.alert('Erro', 'Não foi possível obter o ID Token do Google.');
          return;
      }
      
      // Envia o ID Token para o NestJS
      fetch('http://192.168.18.12:3000/auth/google/mobile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }), // 🚨 Enviamos 'idToken'
      })
        .then(res => {
          if (!res.ok) {
            throw new Error('Falha na autenticação do backend.');
          }
          return res.json();
        })
        .then(data => {
            console.log('JWT DO BACKEND RECEBIDO:', data.access_token);
            // Salve data.access_token no AsyncStorage ou Context/Redux
        })
        .catch(err => {
            console.error('Erro de comunicação com o backend:', err);
            Alert.alert('Erro', 'Falha ao autenticar com o servidor.');
        });
    }
  }, [state]);


  // const [request, response, promptAsync]= Google.useAuthRequest({
  //  androidClientId: androidClientId, scopes: ['openid', 'profile', 'email'],redirectUri: AuthSession.makeRedirectUri({ scheme: "googleauthapp" }),
  // })

  const google = async () => {
    try {
      await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();

    if (isSuccessResponse(response)) {
  
      setState(response);
      console.log(response.data);
    } else{
      console.log('cancelou');
    }
    } catch (error) {
      if (isErrorWithCode(error)) {
        console.log('oi');
      switch (error.code) {
        case statusCodes.IN_PROGRESS:
          // operation (eg. sign in) already in progress
          break;
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
          // Android only, play services not available or outdated
          break;
        default:
        // some other error happened
      }
    } else {
      // an error that's not related to google sign in occurred
    }
    }
  }

  return (
    
    <GluestackUIProvider config={config}>
      <View className='flex-1 justify-center items-center bg-red-600'>
      {/* <Button disabled={!request} title="Login Google" onPress={() => promptAsync(
  )} /> */}
      <GoogleSigninButton
        style={{ width: 192, height: 48 }}
        size={GoogleSigninButton.Size.Wide}
        color={GoogleSigninButton.Color.Dark}
        onPress={google}
        />
    </View>
        </GluestackUIProvider>
  );
}