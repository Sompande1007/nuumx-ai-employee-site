// Loudness of Nav's recorded introduction (src/assets/nav-intro.mp3), measured once with ffmpeg, in the same format as
// nia-loudness.ts: one character per 50 ms, '0' is silence and 'z' the loudest. It drives Nav's orb; the recording plays as
// plain audio. Re-measure if the recording changes.
export const NAV_LOUDNESS_STEP = 0.05;
export const NAV_LOUDNESS = "01<y[FPE@9110Z`QMYVQPRK@71101001C^YJ3<]i\\bd^ROTN4MVVUMIJ32[elWOD6?49;761111100000015PUPB5FA>BBC:CKLE23522AE2AF6?<515GLNE;<><?C?2124::2311DCD]f^bfcWWTYVTUYJ:BDFEA@ABNQ>FA>9FT[OCE<4112211225abTS36alYG;HL9322bA2=<:<6149B>;;JN<JC:42421000002HKDOzeYTTgf^W`YQB325;F7221]^^[TSVY7611XmN3315;GC;21VdWTOKWrQ3HWQ>58LA17:931102000000AJOUYa[f@_YFVRN233OC8APH626DFC451NU[QM66=D?7;;7897411100001O_dAZ?2IL>OC?7ID311La\\QPWY9JPGFD=;;9651110000001VbOQSYIYKF:21100005PZ9319]IFZom^[aC7tYSQRNRD5<]OSMeN9O5LKG8?C98611000";
