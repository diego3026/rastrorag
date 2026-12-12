function MS26_E11_marcas(A, thP, yl)
%MS26_E11_MARCAS Líneas de los umbrales analíticos en theta:
%   punteada = borde theta_B, discontinua = transcrítica theta_T,
%   punto-raya = presupuesto theta_P(c).
plot([A.thetaB A.thetaB], yl, 'k:', 'LineWidth', 1.5);
plot([A.thetaT A.thetaT], yl, 'k--', 'LineWidth', 1.2);
plot([thP thP], yl, 'k-.', 'LineWidth', 1.2);
end
