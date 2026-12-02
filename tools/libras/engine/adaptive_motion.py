"""Conservative timing policy. Thresholds are provisional engineering targets."""
import math
def duration_for(max_degrees, min_seconds=.40, speed_deg_s=180., acceleration_deg_s2=1000.):
    # Quintic easing: peak first derivative 1.875, peak second 10/sqrt(3).
    a=abs(float(max_degrees))
    return max(min_seconds,1.875*a/speed_deg_s,math.sqrt((10/math.sqrt(3))*a/acceleration_deg_s2))
def affected_joints(pairs):
    """Return only chains implicated by reported region names (palm is fixed)."""
    out=set()
    for pair in pairs:
        for region in pair.split(" vs "):
            if region=="palm":continue
            if region[-1:].isdigit():
                d=region[:-1];i=int(region[-1])
                if d in ("Thumb","Index","Middle","Ring","Pinky"):
                    for j in range(1,i+1):out.add((d,j))
    return sorted(out)
