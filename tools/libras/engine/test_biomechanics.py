import unittest,math
from biomechanics import *
from landmark_reference import bend,extract
class TestProfiles(unittest.TestCase):
    def test_joint_windows(self):
        for case in ("hook","tabletop","full","opposition"):
            for d,a in target_angles(case).items():
                self.assertEqual(motion_angles(a,"close",0),(0,0,0))
                self.assertEqual(motion_angles(a,"close",1),a)
                self.assertEqual(motion_angles(a,"open",0),a)
                self.assertEqual(motion_angles(a,"open",1),(0,0,0))
                last=(0,0,0)
                for n in range(101):
                    x=motion_angles(a,"close",n/100)
                    self.assertTrue(all(l-1e-8<=v<=m+1e-8 for l,v,m in zip(last,x,a)))
                    last=x
    def test_sequence_and_coupling(self):
        a=target_angles("full")["Index"]
        self.assertGreater(motion_angles(a,"close",.08)[1],0)
        self.assertEqual(motion_angles(a,"close",.08)[0],0)
        self.assertEqual(motion_angles(a,"open",.08)[1],a[1])
        for d,a in target_angles("full").items():self.assertAlmostEqual(a[2]/a[1],DIGIT_RATIOS[d])
    def test_isolation(self):
        self.assertTrue(all(a[0]==0 for a in target_angles("hook").values()))
        self.assertTrue(all(a[1:]==(0,0) for a in target_angles("tabletop").values()))
    def test_bends(self):
        self.assertAlmostEqual(bend([0,0,0],[1,0,0],[1,1,0]),90)
        self.assertIsNone(bend([0,0,0],[0,0,0],[1,1,0]))
        r=extract({"coordinate_space":"world_3d","frames":[{"time_s":0,"landmarks":None}]})
        self.assertFalse(r["frames"][0]["available"])
        with self.assertRaises(ValueError):extract({"coordinate_space":"image_2d","frames":[]})
if __name__=="__main__":unittest.main()
