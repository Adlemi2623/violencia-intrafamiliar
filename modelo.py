import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier

# ==========================================
# CARGA DE DATOS
# ==========================================
df = pd.read_excel("encuesta.xlsx")
df.columns = df.columns.str.strip()

df = df.drop(columns=["Marca temporal", "¿Cuál es tu nombre?"], errors="ignore")

# ==========================================
# LIMPIEZA
# ==========================================
for c in df.columns:
    df[c] = pd.to_numeric(df[c], errors="coerce")

df = df.dropna()

# ==========================================
# FEATURES
# ==========================================
preguntas = [
    "¿Te sientes tranquilo/a cuando estas en casa?",
    "¿Consideras tu hogar un lugar seguro?",
    "¿El ambiente en casa se vuelve tenso?",
    "¿Te han hecho sentir menos?",
    "¿Has presenciado conflictos fuertes?",
    "¿Alguien levanta la voz de forma agresiva?",
    "Prefieres no hablar para evitar conflictos?",
    "¿Has sentido miedo dentro de tu hogar?"
]

X = df[preguntas]

# ==========================================
# 🔥 FIX CRÍTICO: DEFINIR CLASES BIEN
# ==========================================
objetivo = df.columns[-1]
y = df[objetivo]

# eliminar clase inválida (4)
df = df[df[objetivo].isin([0, 1, 2, 3])]

X = df[preguntas]
y = df[objetivo]

print("Distribución real:")
print(y.value_counts())

# ==========================================
# TRAIN
# ==========================================
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

modelo = RandomForestClassifier(
    n_estimators=300,
    random_state=42,
    class_weight="balanced"
)

modelo.fit(X_train, y_train)

# ==========================================
# GUARDAR
# ==========================================
joblib.dump(modelo, "modelo.pkl")
joblib.dump(preguntas, "columnas.pkl")

print("Modelo entrenado correctamente")