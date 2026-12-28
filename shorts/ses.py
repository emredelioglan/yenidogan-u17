"""Özgün ritim, efektler ve (varsa) Türkçe seslendirme. Kullanım: ses.py plan.json cikti.wav"""
import json, sys, wave
import numpy as np
SR = 44100
plan = json.load(open(sys.argv[1])); S = plan["sahneler"]
N = int(plan["toplam"] * SR); muzik = np.zeros(N); efekt = np.zeros(N); ses = np.zeros(N)
r = np.random.default_rng(7)

def ekle(hedef, x, t, k=1.0):
    i = int(t * SR)
    if 0 <= i < N: x = x[:N - i]; hedef[i:i + len(x)] += x * k

def z(s): return np.arange(int(s * SR)) / SR
def davul(): t = z(.3); return np.sin(2*np.pi*(48*t + 9*(1-np.exp(-t*28)))) * np.exp(-t*13)
def zil(s=.05): t = z(s); return np.diff(r.normal(size=len(t)+1)) * np.exp(-t*85) * .35
def bas(f): t = z(.34); return np.tanh(2*np.sin(2*np.pi*f*t)) * np.exp(-t*6) * np.minimum(1, t*150)
def alkis(): t = z(.16); return r.normal(size=len(t)) * np.exp(-t*30) * .4
def gecis(): t = z(.3); x = np.convolve(r.normal(size=len(t)), np.ones(12)/12, "same"); return x*np.sin(np.pi*t/.3)**2
def vurus(): t = z(.14); return (np.sin(2*np.pi*115*t)+r.normal(size=len(t))*.3)*np.exp(-t*38)

# Tempo videoya tam bölünür: döngü başa sararken ritim kaymaz.
olcu = max(1, round(plan["toplam"] * 104 / 240)); v = plan["toplam"] / (olcu * 4)
kok = [55, 55, 65.4, 49]
for i in range(olcu * 4):
    t = i * v
    if i % 2 == 0: ekle(muzik, davul(), t, .85)
    else: ekle(muzik, alkis(), t, .5)
    ekle(muzik, zil(), t, .3); ekle(muzik, zil(), t + v/2, .5)
    if i % 4 != 3: ekle(muzik, bas(kok[(i//4) % 4]), t + (v/2 if i % 2 else 0), .3)
for i, s in enumerate(S):
    b, d = s["bas"], s["sure"]
    if i: ekle(efekt, gecis(), b - .15, .8)
    if s["tip"] == "duvar1": ekle(efekt, vurus(), b + .4*d, .9); ekle(efekt, vurus(), b + .95*d, .7)
    if s["tip"] == "duvar3": ekle(efekt, vurus(), b + .2*d, .9)
    if s.get("wav"):
        w = wave.open(s["wav"]); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768
        f = w.getframerate(); x = np.interp(np.arange(int(len(x)*SR/f))*f/SR, np.arange(len(x)), x)
        ekle(ses, x / max(.01, np.abs(x).max()), b + .12, .85)
if ses.any():  # konuşma sırasında müziği kıs
    zarf = np.convolve((np.abs(ses) > .02).astype(float), np.ones(SR//5)/(SR//5), "same")
    muzik *= 1 - .72 * np.clip(zarf * 2, 0, 1); efekt *= .6
x = np.tanh(muzik*.6 + efekt*.6 + ses)
x = (x / np.abs(x).max() * .89 * 32767).astype(np.int16)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
