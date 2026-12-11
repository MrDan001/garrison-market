import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { StatusBar } from 'expo-status-bar';

const API_BASE = (process.env.EXPO_PUBLIC_API_BASE_URL || 'https://www.gmstock.co').replace(/\/$/, '');
const TOKEN_KEY = 'garrison.mobile.session';
type User = { id: number; email: string; role: string; fullName: string | null; storeName: string | null; currencyCode: string; businessCountry: string };
type Tab = 'Home' | 'Inventory' | 'Sales' | 'More';

async function api<T>(path: string, token?: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data as T;
}

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('Home');

  useEffect(() => {
    let active = true;
    (async () => {
      const saved = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!saved) { if (active) setLoading(false); return; }
      try {
        const result = await api<{ user: User }>('/api/mobile/auth/me', saved);
        if (active) { setToken(saved); setUser(result.user); }
      } catch { await SecureStore.deleteItemAsync(TOKEN_KEY); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  const greeting = useMemo(() => {
    const name = user?.fullName?.trim().split(/\s+/)[0];
    return name ? `Hello, ${name}` : 'Welcome back';
  }, [user]);

  async function signIn() {
    setError('');
    if (!email.trim() || !password) { setError('Enter your email and password.'); return; }
    setBusy(true);
    try {
      const result = await api<{ token: string; user: User }>('/api/mobile/auth/login', undefined, { method: 'POST', body: JSON.stringify({ email: email.trim(), password, deviceName: Platform.OS === 'ios' ? 'iPhone / iPad' : 'Android device' }) });
      await SecureStore.setItemAsync(TOKEN_KEY, result.token, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
      setToken(result.token); setUser(result.user); setPassword('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to sign in.'); }
    finally { setBusy(false); }
  }

  async function signOut() {
    if (token) { try { await api('/api/mobile/auth/logout', token, { method: 'POST' }); } catch { /* local sign-out still clears the credential */ } }
    await SecureStore.deleteItemAsync(TOKEN_KEY); setToken(null); setUser(null); setTab('Home');
  }

  if (loading) return <SafeAreaView style={s.loading}><StatusBar style="light"/><ActivityIndicator color="#B9E58B" size="large"/><Text style={s.loadingText}>Preparing your workspace</Text></SafeAreaView>;
  if (!user || !token) return <SafeAreaView style={s.screen}><StatusBar style="light"/><KeyboardAvoidingView style={s.loginWrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><View style={s.brandRow}><View style={s.logo}><Text style={s.logoText}>G</Text></View><View><Text style={s.brand}>GARRISON MARKET</Text><Text style={s.brandSub}>BUSINESS MANAGEMENT</Text></View></View><View style={s.loginIntro}><Text style={s.eyebrow}>YOUR BUSINESS, IN YOUR HANDS</Text><Text style={s.loginTitle}>A clearer view of your business.</Text><Text style={s.loginCopy}>Sign in with the account you already use on Garrison Market.</Text></View><View style={s.form}><Text style={s.fieldLabel}>EMAIL ADDRESS</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="you@business.com" placeholderTextColor="#82908A" style={s.input} accessibilityLabel="Email address"/><Text style={s.fieldLabel}>PASSWORD</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter your password" placeholderTextColor="#82908A" style={s.input} accessibilityLabel="Password" onSubmitEditing={signIn}/>{!!error && <Text style={s.error}>{error}</Text>}<Pressable style={[s.primaryButton, busy && s.disabled]} onPress={signIn} disabled={busy}><Text style={s.primaryButtonText}>{busy ? 'Signing in…' : 'Sign in securely'}</Text>{busy && <ActivityIndicator color="#142019"/>}</Pressable><Text style={s.secureNote}>Your mobile session is protected separately from your web login.</Text></View><Text style={s.footer}>GARRISON MARKET  ·  RUN YOUR BUSINESS WITH CLARITY</Text></KeyboardAvoidingView></SafeAreaView>;

  return <SafeAreaView style={s.screen}><StatusBar style="light"/><View style={s.topBar}><View style={s.brandRow}><View style={s.logoSmall}><Text style={s.logoTextSmall}>G</Text></View><View><Text style={s.brandSmall}>GARRISON MARKET</Text><Text style={s.brandSubSmall}>{user.storeName || 'Your business workspace'}</Text></View></View><View style={s.avatar}><Text style={s.avatarText}>{(user.fullName || user.email).slice(0,1).toUpperCase()}</Text></View></View><ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>{tab === 'Home' ? <><Text style={s.eyebrow}>{user.role.toUpperCase()} WORKSPACE</Text><Text style={s.greeting}>{greeting}.</Text><Text style={s.pageCopy}>Keep an eye on the details that move your business forward.</Text><View style={s.heroCard}><Text style={s.heroLabel}>YOUR BUSINESS AT A GLANCE</Text><Text style={s.heroTitle}>Good decisions start with good records.</Text><Text style={s.heroCopy}>Your live business information will appear here as each mobile module is connected.</Text><View style={s.pill}><View style={s.dot}/><Text style={s.pillText}>Account connected</Text></View></View><Text style={s.sectionTitle}>YOUR WORKSPACE</Text><View style={s.moduleGrid}>{(['Inventory','Sales','More'] as Tab[]).map((item, i) => <Pressable key={item} style={s.moduleCard} onPress={() => setTab(item)}><View style={s.moduleIcon}><Text style={s.moduleIconText}>{['▦','↗','•••'][i]}</Text></View><Text style={s.moduleTitle}>{item}</Text><Text style={s.moduleCopy}>{['Products and stock','Sales and transactions','Reports, team and settings'][i]}</Text><Text style={s.moduleArrow}>Open  →</Text></Pressable>)}</View><View style={s.noteCard}><Text style={s.noteTitle}>Built for the way your team works</Text><Text style={s.noteCopy}>Owner and staff access will follow the permissions already assigned to each account.</Text></View></> : <><Text style={s.eyebrow}>GARRISON MARKET</Text><Text style={s.greeting}>{tab}</Text><Text style={s.pageCopy}>{tab === 'Inventory' ? 'Products, stock levels and stock movements.' : tab === 'Sales' ? 'Sales activity, customer payments and daily totals.' : 'Your account, reports and team tools.'}</Text><View style={s.emptyCard}><View style={s.emptyIcon}><Text style={s.moduleIconText}>{tab === 'Inventory' ? '▦' : tab === 'Sales' ? '↗' : '•••'}</Text></View><Text style={s.emptyTitle}>This section is being connected</Text><Text style={s.emptyCopy}>The mobile foundation is in place. This module will be connected to your live Garrison Market records in the next development phase.</Text></View></> }</ScrollView><View style={s.tabBar}>{(['Home','Inventory','Sales','More'] as Tab[]).map((item) => <Pressable key={item} style={s.tabItem} onPress={() => setTab(item)}><Text style={[s.tabLabel, tab === item && s.tabActive]}>{item}</Text><View style={[s.tabIndicator, tab === item && s.tabIndicatorActive]}/></Pressable>)}</View>{tab === 'More' && <Pressable style={s.signOut} onPress={signOut}><Text style={s.signOutText}>Sign out</Text></Pressable>}</SafeAreaView>;
}

const s = StyleSheet.create({ screen:{flex:1,backgroundColor:'#101B18'}, loading:{flex:1,backgroundColor:'#101B18',alignItems:'center',justifyContent:'center',gap:14}, loadingText:{color:'#A9B7AF',fontSize:13}, loginWrap:{flex:1,paddingHorizontal:26,paddingTop:28,paddingBottom:18,justifyContent:'space-between'}, brandRow:{flexDirection:'row',alignItems:'center',gap:12}, logo:{width:44,height:44,borderRadius:14,backgroundColor:'#B9E58B',alignItems:'center',justifyContent:'center'}, logoText:{fontSize:26,fontWeight:'900',color:'#142019'}, brand:{fontSize:13,fontWeight:'900',letterSpacing:2,color:'#F2F4EF'}, brandSub:{fontSize:9,letterSpacing:1.8,color:'#82918A',marginTop:4}, loginIntro:{marginTop:46,marginBottom:30}, eyebrow:{fontSize:10,fontWeight:'800',letterSpacing:2,color:'#B9E58B'}, loginTitle:{fontSize:38,lineHeight:44,fontWeight:'800',letterSpacing:-1.3,color:'#F3F5F0',marginTop:15,maxWidth:340}, loginCopy:{fontSize:15,lineHeight:23,color:'#AAB7B0',marginTop:13,maxWidth:330}, form:{gap:10}, fieldLabel:{fontSize:10,fontWeight:'800',letterSpacing:1.5,color:'#AAB7B0',marginTop:8}, input:{height:54,borderRadius:13,borderWidth:1,borderColor:'#34443D',backgroundColor:'#182520',paddingHorizontal:16,color:'#F4F6F1',fontSize:15}, primaryButton:{height:56,borderRadius:14,backgroundColor:'#B9E58B',marginTop:15,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:10}, primaryButtonText:{fontSize:15,fontWeight:'900',color:'#142019'}, disabled:{opacity:.65}, error:{color:'#FF9E91',fontSize:13,marginTop:4}, secureNote:{fontSize:11,lineHeight:17,color:'#82918A',textAlign:'center',marginTop:8}, footer:{fontSize:9,letterSpacing:1.3,color:'#66756D',textAlign:'center',marginTop:28}, topBar:{paddingHorizontal:22,paddingVertical:16,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomWidth:1,borderBottomColor:'#26362F'}, logoSmall:{width:36,height:36,borderRadius:12,backgroundColor:'#B9E58B',alignItems:'center',justifyContent:'center'}, logoTextSmall:{fontSize:21,fontWeight:'900',color:'#142019'}, brandSmall:{fontSize:11,fontWeight:'900',letterSpacing:1.6,color:'#F2F4EF'}, brandSubSmall:{fontSize:10,color:'#8C9B93',marginTop:3}, avatar:{width:36,height:36,borderRadius:18,backgroundColor:'#30443A',alignItems:'center',justifyContent:'center'}, avatarText:{fontWeight:'800',color:'#D7E8CC'}, content:{padding:22,paddingBottom:36}, greeting:{fontSize:32,fontWeight:'800',letterSpacing:-.8,color:'#F3F5F0',marginTop:12}, pageCopy:{fontSize:14,lineHeight:21,color:'#AAB7B0',marginTop:8,marginBottom:22}, heroCard:{backgroundColor:'#20342A',borderRadius:22,padding:22,borderWidth:1,borderColor:'#385343'}, heroLabel:{fontSize:9,fontWeight:'900',letterSpacing:1.7,color:'#B9E58B'}, heroTitle:{fontSize:25,lineHeight:31,fontWeight:'800',color:'#F3F5F0',marginTop:16,maxWidth:290}, heroCopy:{fontSize:13,lineHeight:20,color:'#B5C2BA',marginTop:10}, pill:{flexDirection:'row',alignItems:'center',alignSelf:'flex-start',gap:7,backgroundColor:'#304B3A',borderRadius:20,paddingHorizontal:11,paddingVertical:8,marginTop:18}, dot:{width:7,height:7,borderRadius:4,backgroundColor:'#B9E58B'}, pillText:{fontSize:10,fontWeight:'700',color:'#DCEBD2'}, sectionTitle:{fontSize:10,fontWeight:'900',letterSpacing:1.7,color:'#9AA9A1',marginTop:28,marginBottom:13}, moduleGrid:{gap:11}, moduleCard:{backgroundColor:'#192721',borderRadius:17,padding:17,borderWidth:1,borderColor:'#2D3C35'}, moduleIcon:{width:36,height:36,borderRadius:11,backgroundColor:'#2C4034',alignItems:'center',justifyContent:'center',marginBottom:13}, moduleIconText:{fontSize:17,fontWeight:'900',color:'#B9E58B'}, moduleTitle:{fontSize:16,fontWeight:'800',color:'#F0F3ED'}, moduleCopy:{fontSize:12,color:'#9BAAA2',marginTop:5}, moduleArrow:{fontSize:11,fontWeight:'800',color:'#B9E58B',marginTop:13}, noteCard:{padding:17,borderRadius:16,backgroundColor:'#17231E',marginTop:16}, noteTitle:{fontSize:13,fontWeight:'800',color:'#EAF0E7'}, noteCopy:{fontSize:12,lineHeight:18,color:'#91A097',marginTop:6}, emptyCard:{borderRadius:20,backgroundColor:'#192721',borderWidth:1,borderColor:'#2D3C35',padding:24,alignItems:'center',marginTop:12}, emptyIcon:{width:54,height:54,borderRadius:17,backgroundColor:'#2C4034',alignItems:'center',justifyContent:'center',marginBottom:18}, emptyTitle:{fontSize:18,fontWeight:'800',color:'#F0F3ED',textAlign:'center'}, emptyCopy:{fontSize:13,lineHeight:20,color:'#9BAAA2',textAlign:'center',marginTop:9}, tabBar:{flexDirection:'row',justifyContent:'space-around',paddingTop:12,paddingBottom:10,borderTopWidth:1,borderTopColor:'#26362F',backgroundColor:'#14201B'}, tabItem:{alignItems:'center',gap:9,minWidth:65}, tabLabel:{fontSize:11,fontWeight:'700',color:'#7D8D84'}, tabActive:{color:'#D7EDC5'}, tabIndicator:{height:3,width:22,borderRadius:2,backgroundColor:'transparent'}, tabIndicatorActive:{backgroundColor:'#B9E58B'}, signOut:{paddingVertical:12,alignItems:'center',backgroundColor:'#14201B'}, signOutText:{fontSize:12,fontWeight:'800',color:'#FFAB9D'} });