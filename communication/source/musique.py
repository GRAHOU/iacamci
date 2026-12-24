"""Musique originale (120 BPM) : python musique.py sortie.wav duree"""
import sys, wave
import numpy as np
R = 44100
sortie, duree = sys.argv[1], float(sys.argv[2])
n = int(R * duree); mix = np.zeros((n + R * 3, 2)); rng = np.random.default_rng(7)
def poser(t, son, g=1.0, pan=0.0):
    i = int(t * R); f = min(len(son), len(mix) - i)
    mix[i:i+f, 0] += son[:f] * g * (1 - max(pan, 0)); mix[i:i+f, 1] += son[:f] * g * (1 + min(pan, 0))
def tps(d): return np.arange(int(R * d)) / R
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def grosse():
    t = tps(.35); return np.sin(2*np.pi*(48*t + 14*(1-np.exp(-t*32)))) * np.exp(-t*11)
def clap():
    t = tps(.2); b = np.diff(rng.standard_normal(len(t)+1)); return b * np.exp(-t*26) * .6
def charley():
    t = tps(.05); b = np.diff(rng.standard_normal(len(t)+2), 2); return b * np.exp(-t*90) * .3
def marimba(m):  # timbre de lame de bois, proche du balafon
    t = tps(.7); f = hz(m); return np.sin(2*np.pi*f*t)*np.exp(-t*7) + .35*np.sin(2*np.pi*f*3.9*t)*np.exp(-t*22)
def basse(m, d):
    t = tps(d); f = hz(m); return (np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*np.minimum(1, t*200)*np.minimum(1, (d-t)*40)
accords = [(57, [69,72,76,79]), (53, [69,72,77,81]), (48, [67,72,76,79]), (55, [67,71,74,79])]
motif = [0, 2, 1, 3, 2, 1, 3, 2]
T = .5; fin = duree - 3.5  # la rythmique s'allège sur le carton final
for k in range(int(duree / T)):
    t = k * T; fond, notes = accords[(k // 4) % 4]
    calme = t >= fin + 2
    if not calme:
        poser(t, grosse(), .9)
        if k % 2: poser(t, clap(), .5)
        poser(t + .25, charley(), .5, .3); poser(t + .375, charley(), .25, -.3)
        poser(t, basse(fond - 12, .22), .4); poser(t + .25, basse(fond - 12, .2), .3)
    for e in (0, 1):
        i = (k * 2 + e) % 8
        if t + e * .25 < duree - 1: poser(t + e*.25, marimba(notes[motif[i]]), .3, .35 if e else -.35)
mix = np.tanh(mix[:n] * .9); f = int(R * .9); mix[-f:] *= np.linspace(1, 0, f)[:, None]
with wave.open(sortie, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((mix * 30000).astype("<i2").tobytes())
