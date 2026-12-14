#include <algorithm>
#include <vector>
#include <cmath>
using namespace std;
double eps;
struct P{double x,y,z; P operator-(P a)const{return{x-a.x,y-a.y,z-a.z};}
 P cross(P a)const{return{y*a.z-z*a.y,z*a.x-x*a.z,x*a.y-y*a.x};}
 double dot(P a)const{return x*a.x+y*a.y+z*a.z;}
 bool lt(P b)const{return x+eps<b.x||y+eps<b.y||z+eps<b.z;}
};
struct Box{P lo={1e8,1e8,1e8},hi={-1e8,-1e8,-1e8};
 void add(P a){lo={min(lo.x,a.x),min(lo.y,a.y),min(lo.z,a.z)};hi={max(hi.x,a.x),max(hi.y,a.y),max(hi.z,a.z)};}
 bool near(const Box& b)const{return !hi.lt(b.lo)&&!b.hi.lt(lo);}
};
struct Face:Box{P p[3],d[3],n;
 void init(P* a){for(int i=0;i<3;i++){add(p[i]=a[i]);d[i]=a[(i+1)%3]-a[i];}n=d[0].cross(d[1]);}
 bool hit(const Face& b)const{
 if(!near(b))return false;
 auto sep=[&](P a){
  double m=a.dot(a);if(m<1e-19)return false;
  double v[3],w[3];for(int i=0;i<3;i++){v[i]=a.dot(p[i]);w[i]=a.dot(b.p[i]);}
  double s=max(*min_element(v,v+3)-*max_element(w,w+3),*min_element(w,w+3)-*max_element(v,v+3));
  return s>0&&s*s>eps*eps*m;
 };
 if(sep(n)||sep(b.n))return false;
 for(auto &u:d){if(sep(n.cross(u)))return false;for(auto&v:b.d)if(sep(u.cross(v)))return false;}
 for(auto &v:b.d)if(sep(b.n.cross(v)))return false;
 return true;
 }
 bool ray(P q)const{
 P dir={.857,1.141,.331},a=p[1]-p[0],b=p[2]-p[0],c=dir.cross(b),r=q-p[0];
 double f=a.dot(c);if(abs(f)<1e-10)return false;
 double u=r.dot(c)/f; if(u<0||u>1)return false;
 P j=r.cross(a); double v=dir.dot(j)/f;return v>=0&&v+u<=1&&b.dot(j)/f>0;
 }
};
struct Part:Box{int i; vector<Face> t;
 bool contains(P q)const{if(q.lt(lo)||hi.lt(q))return false;int k=0;for(auto &a:t)k+=a.ray(q);return k%2;}
 bool hit(const Part&b)const{
 if(!near(b)||t.empty()||b.t.empty())return false;
 for(auto &a:t)if(a.near(b))for(auto &f:b.t)if(f.near(*this)&&a.hit(f))return true;
 return contains(b.t[0].p[0])||b.contains(t[0].p[0]);
 }
};
extern "C" int getcontacts(int n,int* sizes,P* vertices,int* out,int cap,double tol){
 eps=tol;vector<Part>a(n);int k=0;
 for(int i=0;i<n;i++){a[i].i=i;for(int j=0;j<sizes[i];j++,vertices+=3){
  Face f;f.init(vertices);if(f.n.dot(f.n)<1e-20)continue;
  a[i].add(f.lo);a[i].add(f.hi);a[i].t.push_back(f);}}
 sort(a.begin(),a.end(),[](const Part&u,const Part&v){return u.lo.x<v.lo.x;});
 for(int i=0;i<n;i++)for(int j=i+1;j<n&&a[j].lo.x<=a[i].hi.x+eps;j++)if(a[i].hit(a[j])){
 if(k==cap)return -1;out[k*2]=a[i].i;out[k*2+1]=a[j].i;k++;}
 return k;
}
