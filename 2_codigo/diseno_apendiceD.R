# Diseño v3: 4 historias x 16 combinaciones (U, E, C, R); 8 versiones base
# En cada celda, las dos combinaciones que ve el participante en esa historia
v <- list(
  "B1-1" = c(A = "0101/1111", B = "0011/1010", C = "0000/0110", D = "1001/1100"),
  "B1-2" = c(A = "0110/1010", B = "1001/1100", C = "0101/1111", D = "0000/0011"),
  "B1-3" = c(A = "0000/0011", B = "0101/1111", C = "1001/1100", D = "0110/1010"),
  "B1-4" = c(A = "1001/1100", B = "0000/0110", C = "0011/1010", D = "0101/1111"),
  "B2-1" = c(A = "0010/1011", B = "0100/1000", C = "0001/0111", D = "1101/1110"),
  "B2-2" = c(A = "0001/1101", B = "0111/1110", C = "1000/1011", D = "0010/0100"),
  "B2-3" = c(A = "0100/0111", B = "1011/1101", C = "0010/1110", D = "0001/1000"),
  "B2-4" = c(A = "1000/1110", B = "0001/0010", C = "0100/1101", D = "0111/1011"))
filas <- list()
for (ver in names(v)) for (h in names(v[[ver]])) {
  for (cc in strsplit(v[[ver]][[h]], "/")[[1]]) {
    x <- as.integer(strsplit(cc, "")[[1]])
    filas[[length(filas) + 1]] <- data.frame(version = ver, historia = h,
      comb = cc, X1 = x[1], X2 = x[2], X3 = x[3], X4 = x[4])
  }
}
d <- do.call(rbind, filas)
d$bloque <- ifelse((d$X1 + d$X2 + d$X3 + d$X4) %% 2 == 0, 1, 2)  # I = X1X2X3X4
# Cada historia aparece una vez en cada una de las 16 combinaciones
stopifnot(all(table(d$historia, d$comb) == 1))
e <- 2 * d[, c("X1", "X2", "X3", "X4")] - 1    # codificación de efectos
round(cor(e), 2)                                # factores ortogonales
round(cor(e, model.matrix(~ historia - 1, d)), 2)  # ortogonales a la historia
dif <- aggregate(cbind(X1, X2, X3, X4) ~ version + historia, d,
                 function(x) x[1] != x[2])
table(rowSums(dif[, 3:6]))           # los 32 pares difieren en 2 factores
tipo <- apply(dif[, 3:6], 1, function(z) paste(which(z), collapse = ""))
table(tipo, dif$historia)            # 6 tipos de cambio en cada historia
