import React, { useEffect, useRef, useState } from 'react';
import { Linking, StatusBar, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';

const MEET = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/;

export default function App() {
  const [link, setLink] = useState('');
  const [secs, setSecs] = useState('30');
  const [auto, setAuto] = useState(true);
  const [left, setLeft] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [startedLink, setStartedLink] = useState('');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const trimmed = link.trim();
  const valid = MEET.test(trimmed);

  function stop() {
    if (timer.current) {
      clearInterval(timer.current);
    }
    timer.current = null;
    setLeft(null);
  }

  useEffect(() => {
    return () => stop();
  }, []);

  function openMeet(url: string) {
    Linking.openURL(url).catch(() => setMessage('Could not open the link.'));
  }

  function schedule() {
    stop();
    setMessage('');
    setStartedLink(trimmed);
    const url = trimmed;
    let n = parseInt(secs, 10);
    if (!(n >= 5)) {
      n = 5;
    }
    const endAt = Date.now() + n * 1000;
    setLeft(n);
    timer.current = setInterval(() => {
      const s = Math.ceil((endAt - Date.now()) / 1000);
      if (s <= 0) {
        stop();
        if (auto) {
          setMessage('Opening Google Meet...');
          openMeet(url);
        } else {
          setMessage('Meeting is starting. Tap Join now.');
        }
      } else {
        setLeft(s);
      }
    }, 250);
  }

  function cancel() {
    stop();
    setMessage('Cancelled. Nothing was opened.');
  }

  const showGuard = left !== null && auto && left <= 10;

  return (
    <View style={s.page}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1020" />
      <View style={s.logo}><Text style={s.logoText}>J</Text></View>
      <Text style={s.title}>Joinara</Text>
      <Text style={s.sub}>Never miss a meeting. Your Google Meet opens on time, only when you allow it.</Text>

      <Text style={s.label}>Google Meet link</Text>
      <TextInput
        style={s.input}
        value={link}
        onChangeText={setLink}
        placeholder="https://meet.google.com/abc-defg-hij"
        placeholderTextColor="#6B7390"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {trimmed.length > 0 && (
        <Text style={valid ? s.ok : s.bad}>
          {valid ? 'Verified Meet link' : 'Unsafe: not an official Meet address'}
        </Text>
      )}

      <Text style={s.label}>Meeting starts in (seconds)</Text>
      <TextInput style={s.input} value={secs} onChangeText={setSecs} keyboardType="number-pad" />

      <View style={s.row}>
        <Switch value={auto} onValueChange={setAuto} />
        <Text style={s.rowText}>Auto-Join (open the link by itself)</Text>
      </View>

      <TouchableOpacity style={[s.gold, !valid && s.disabled]} disabled={!valid} onPress={schedule}>
        <Text style={s.goldText}>Schedule meeting</Text>
      </TouchableOpacity>

      {left !== null && <Text style={s.big}>{left}s</Text>}
      {message !== '' && <Text style={s.msg}>{message}</Text>}
      {message.startsWith('Meeting is starting') && (
        <TouchableOpacity style={s.gold} onPress={() => openMeet(startedLink)}>
          <Text style={s.goldText}>Join now</Text>
        </TouchableOpacity>
      )}

      {showGuard && (
        <View style={s.guard}>
          <Text style={s.guardTop}>MEETING STARTING</Text>
          <Text style={s.guardNum}>{left}</Text>
          <Text style={s.msg}>Opening Google Meet...</Text>
          <TouchableOpacity style={s.gold} onPress={() => { stop(); openMeet(startedLink); }}>
            <Text style={s.goldText}>Open now</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.ghost} onPress={cancel}>
            <Text style={s.ghostText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#0B1020', padding: 24, paddingTop: 56 },
  logo: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#E6C98A', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 26, fontWeight: '700', color: '#1A1405' },
  title: { fontSize: 34, fontWeight: '700', color: '#F5F1E8', marginTop: 18 },
  sub: { color: '#A9B0C3', marginTop: 8, marginBottom: 8, lineHeight: 20 },
  label: { color: '#A9B0C3', fontSize: 12, fontWeight: '600', marginTop: 16, marginBottom: 6 },
  input: { minHeight: 50, borderRadius: 12, borderWidth: 1, borderColor: '#2A3555', backgroundColor: '#141B2E', color: '#F5F1E8', paddingHorizontal: 14, fontSize: 15 },
  ok: { color: '#5BD69A', fontWeight: '600', marginTop: 8 },
  bad: { color: '#FF8A8A', fontWeight: '600', marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  rowText: { color: '#F5F1E8', marginLeft: 8 },
  gold: { minHeight: 52, borderRadius: 12, backgroundColor: '#E6C98A', alignItems: 'center', justifyContent: 'center', marginTop: 18, paddingHorizontal: 20 },
  goldText: { color: '#1A1405', fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.4 },
  big: { color: '#E6C98A', fontSize: 48, fontWeight: '700', textAlign: 'center', marginTop: 20 },
  msg: { color: '#A9B0C3', textAlign: 'center', marginTop: 10 },
  guard: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#0B1020', alignItems: 'center', justifyContent: 'center', padding: 24 },
  guardTop: { color: '#E6C98A', letterSpacing: 2, fontSize: 12 },
  guardNum: { color: '#E6C98A', fontSize: 120, fontWeight: '700' },
  ghost: { minHeight: 52, borderRadius: 12, borderWidth: 1, borderColor: '#2A3555', alignItems: 'center', justifyContent: 'center', marginTop: 12, paddingHorizontal: 20 },
  ghostText: { color: '#FF8A8A', fontSize: 16, fontWeight: '600' },
});
