f<-function(v)formatC(v,digits=10,format="g")
ex<-list(commute=c(22,25,27,28,30,31,31,33,35,36,38,44), skew=c(1,1,2,2,3,3,4,5,8,31), pair=c(4,6))
for(n in names(ex)){x<-ex[[n]];k<-length(x);cat(n,"n",k,"mean",f(mean(x)),"s",f(sd(x)),"se",f(sd(x)/sqrt(k)),"median",f(median(x)),"\n")
 for(l in c(.8,.9,.95,.99)){t<-t.test(x,conf.level=l);cat("  ",l,f(qt((1+l)/2,k-1)),f(t$conf.int),"\n")}}
x<-ex$commute
for(m in c(30,35,40)){t<-t.test(x,mu=m);cat("mu",m,f(t$statistic),f(t$p.value),"\n")}
cat("summary 52.4 8.3 36:",f(52.4+c(-1,1)*qt(.975,35)*8.3/6)," t vs 50",f(2.4/(8.3/6)),f(2*pt(-2.4/(8.3/6),35)),"\n")
# level at which mu0 sits on the edge = 1-p
t<-t.test(x,mu=35);l<-1-t$p.value;cat("edge",f(l),f(t.test(x,conf.level=l)$conf.int),"\n")
g<-function(x){m<-mean(x);k<-length(x);s2<-mean((x-m)^2);mean((x-m)^3)/s2^1.5*sqrt(k*(k-1))/(k-2)}
cat("G1",f(g(ex$commute)),f(g(ex$skew)),"\n")
q<-quantile(ex$skew,c(.25,.75));cat("fences skew",f(q),f(q+c(-1.5,1.5)*diff(q)),"\n");q<-quantile(ex$commute,c(.25,.75));cat("fences commute",f(q),f(q+c(-1.5,1.5)*diff(q)),"\n")
cat("prediction 95%",f(mean(x)+c(-1,1)*qt(.975,11)*sd(x)*sqrt(1+1/12)),"\n")
for(a in list(c(12,40),c(0,20),c(20,20)))cat("wilson",a,f(prop.test(a[1],a[2],correct=FALSE)$conf.int),"\n")

# Added at the T1 briefing (29 Dec 2026): extra values used in the T1 and T2 tests and in the T5 explainer.
A<-ex$commute;B<-ex$skew
for(x in list(A,B)){k<-length(x);cat("quartiles",f(quantile(x,c(.25,.5,.75))),"\n");for(l in c(.01,.5,.75,.975))cat("  level",l,f(mean(x)+c(-1,1)*qt((1+l)/2,k-1)*sd(x)/sqrt(k)),"\n")}
cat("p of 5.5 for 4, 6:",f(t.test(c(4,6),mu=5.5)$p.value)," p of 100 for A:",f(t.test(A,mu=100)$p.value),"\n")
cat("A + 1e6: s",f(sd(A+1e6)),f(t.test(A+1e6)$conf.int),"\n")
cat("explainer: A values inside its 95% interval:",sum(A>t.test(A)$conf.int[1]&A<t.test(A)$conf.int[2]),"\n")
for(l in c(.91,.92))cat("  A at",l,f(t.test(A,conf.level=l)$conf.int),"\n")
cat("  B without 31:",f(t.test(B[B<31])$conf.int),"  A four times:",f(t.test(rep(A,4))$conf.int),"\n")
