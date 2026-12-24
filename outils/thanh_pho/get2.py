import pyarrow.dataset as ds, pyarrow.fs as fs, pyarrow.parquet as pq, pyarrow.compute as pc, time,os
s=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY'),tls_ca_file_path=os.path.expanduser('~/.ccr/ca-bundle.crt')) if 0 else fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY'))
W,S,E,N=106.265,20.895,106.385,20.985
R='overturemaps-us-west-2/release/2026-12-16.0/'
f=(pc.field('bbox','xmin')<E)&(pc.field('bbox','xmax')>W)&(pc.field('bbox','ymin')<N)&(pc.field('bbox','ymax')>S)
for t in ['theme=transportation/type=segment','theme=base/type=water','theme=base/type=land_use','theme=buildings/type=building']:
    t0=time.time(); d=ds.dataset(R+t,filesystem=s,format='parquet')
    T=d.to_table(filter=f); n=t.split('type=')[1]
    pq.write_table(T,f'/home/user/hd/data/{n}.parquet'); print(n,T.num_rows,time.time()-t0,flush=True)
