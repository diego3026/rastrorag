%% MS26_E11_ejecutar_todo.m · reproduce el Atlas V0 completo de E11
% Ejecutar desde esta carpeta. MATLAB R2019b o posterior, sin toolboxes.
% Tiempo aproximado en un portátil: 5 a 10 minutos (A1-A2 es lo más lento).
clear; close all; clc;
fprintf('1/5 Modelo de techo de calidad (datos sintéticos)\n'); MS26_E11_techo_calidad;      close all;
fprintf('2/5 A1-A2 codim 1\n');                                MS26_E11_Atlas_A1_A2_codim1; close all;
fprintf('3/5 A4 codim 2 y pruebas de artefactos\n');           MS26_E11_Atlas_A4_codim2;    close all;
fprintf('4/5 A5 galería de regímenes\n');                      MS26_E11_Atlas_A5_galeria;   close all;
fprintf('5/5 A7 tabla faro\n');                                MS26_E11_Atlas_A7_faro;
fprintf('Listo. Figuras en la carpeta figs/ y tablas en figs/*.csv\n');
