"""Provisional human-inspired joint profiles; independent of Blender.
References: PMID 37366839 (2023), PMID 21452110 (2011).
Timings and amplitudes are engineering hypotheses, not measured human limits.
"""
import math
DIGIT_RATIOS={"Index":.77,"Middle":.75,"Ring":.75,"Pinky":.57}
CLOSE=((.14,1.0),(0.,.86),(.10,.92)) # MCP, PIP, DIP
OPEN=((0.,.88),(.14,1.0),(.02,.90))
def smooth(t):
    t=max(0.,min(1.,float(t)))
    return t*t*t*(10+t*(-15+6*t))
def window(t,a,b):
    if b<=a:raise ValueError("invalid joint window")
    return smooth((t-a)/(b-a))
def target_angles(case):
    if case not in ("hook","tabletop","full","opposition"):
        raise ValueError("unknown gesture "+case)
    out={}
    for i,(d,r) in enumerate(DIGIT_RATIOS.items()):
        if case=="hook":m,p=0.,72.-2*i
        elif case=="tabletop":m,p=60.-2*i,0.
        elif case=="full":m,p=64.-2*i,76.-2*i
        else:m,p=20.,24.
        out[d]=(m,p,p*r)
    return out
def motion_angles(target,phase,u):
    """Joint windows, separately defined for closure and release."""
    if phase not in ("close","open","hold","rest"):
        raise ValueError("unknown phase")
    if phase=="hold":return tuple(target)
    if phase=="rest":return (0.,0.,0.)
    windows=CLOSE if phase=="close" else OPEN
    values=[window(u,*w) for w in windows]
    return tuple(a*(v if phase=="close" else 1-v) for a,v in zip(target,values))
