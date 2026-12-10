"""Elevation fragments read from the photographs and drawings. Row zero is at the top.
X selects the studied unit. G is glazing, S a separate screened bay, R a recess.
"""
FIELDS={
 1:['OOOGOO','OOGOOO','OGOXOO','OOGOOO','GGGGGG'],
 2:['SSSOOSO','OSOXOSS'],
 3:['OOOOGG','GOXGOG'],
 4:['OOOGOGOO','GGXOGGOG'],
 5:['SSOOSOOS','SOOXOSOS','GROOSOGO'],
 6:['OOOOO','OOORO','OOORO','OOXOO','OOORO','OOOOO'],
 7:['GOGOG','OGXOO'],
 8:['OOGOOOG','OOGOOGG','OOXOOOG','OOGOOOG'],
 9:['OOGOO','OOXOG','GGOOG'],
 10:['SOSGOSGO','SGOXSGOG','GGOGGGOG'],
 11:['OGGOGG','OOXOGG','GGGGGG'],
 12:['OOOROO','OROOOR','OOXOOO','OOOORO'],
 13:['OOOORR','OGOGRR','OOXGOG','GOGOGG'],
 14:['OOOOOO','OOOOOO','OOXOOO','OOOOOO','GGRGRG'],
 15:['OOOOOO','OOXOOO'],
 16:['SSGOSS','GGGGGG','SOXOSG','SSGOOS'],
 17:['OOGOOOO','OOGOGGO','OOXOGGO'],
 18:['OOOOOO','OOOOOO','OOXOOO','OOOOOO'],
 19:['OOOGOG','OOOGOG','OOXGOG','GGGGGG'],
 20:['GOGGOG','OGGGOG','OOXGOG'],
 21:['OOOOOO','OOOOOO','OOXOGG'],
 22:['OGOGOO','OGOGOO','OOXGOG'],
 23:['OOOOOOO','OOOXOOO','OGOOOOG']}
def elevation(c,stage):
 rows=FIELDS[c['id']];iy=next(j for j,r in enumerate(rows) if 'X'in r);ix=rows[iy].index('X')
 return {(x-ix,iy-y):v for y,r in enumerate(rows) for x,v in enumerate(r) if stage==0 or (-1<=x-ix<=1 and -1<=iy-y<=1)}
