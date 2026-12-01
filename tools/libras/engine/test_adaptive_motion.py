import unittest,math
from adaptive_motion import *
class TimingTests(unittest.TestCase):
    def test_duration(self):
        self.assertEqual(duration_for(0),.4)
        self.assertGreater(duration_for(90),duration_for(30))
        self.assertLessEqual(1.875*90/duration_for(90),180.000001)
    def test_locality(self):
        self.assertEqual(affected_joints(["Middle3 vs Ring3"]),[("Middle",1),("Middle",2),("Middle",3),("Ring",1),("Ring",2),("Ring",3)])
        self.assertEqual(affected_joints(["palm vs Thumb2"]),[("Thumb",1),("Thumb",2)])
if __name__=="__main__":unittest.main()
