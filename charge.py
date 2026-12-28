"""Make the short non-musical charging effect used by the intro."""
from math import exp, pi, sin, tanh
from random import Random
from pathlib import Path
from struct import pack
import wave

rate = 44100
rng = Random(101)
audio = bytearray()
phase = 0
for sample in range(round(rate * 2.2)):
    t = sample / rate - .28
    if t < 0:
        audio.extend(b'\0\0')
        continue
    cycles = 2 * pi * 100 * t
    noise = rng.uniform(-1, 1)
    bounce = exp(-95*t) + (.54*exp(-115*(t-.027)) if t > .027 else 0)
    contact = bounce*(.36*noise + .18*sin(13.5*cycles))
    buzz = (.055 + .105*exp(-t/.48)) * (sin(cycles) + .65*sin(2*cycles)
           + .36*sin(4*cycles) + .22*noise*sin(cycles)**6)
    # Stylised converter whine, rising from 360 Hz to about 2 kHz.
    phase += 2*pi*(360 + 1760*(1-exp(-t/.72)) + 6*sin(cycles))/rate
    rise = (.21*sin(phase) + .057*sin(2*phase+.24) + .03*sin(phase*1.008))
    rise *= (1+.07*sin(cycles))*min(1,t/.06)*max(0,min(1,(1.74-t)/.32))
    release = exp(-62*(t-1.65))*(.25*noise+.13*sin(7*cycles)) if t>=1.65 else 0
    level = .86*tanh((contact+buzz+rise+release)*1.57)*min(1,(1.92-t)/.2)
    audio.extend(pack('<h',round(level*32767)))

with wave.open(str(Path(__file__).parent/'public'/'charge.wav'), 'wb') as out:
    out.setparams((1,2,rate,0,'NONE','NONE'))
    out.writeframes(audio)
