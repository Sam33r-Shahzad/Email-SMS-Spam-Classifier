import os
import pickle
import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns
from sklearn.ensemble import (
    AdaBoostClassifier,
    BaggingClassifier,
    ExtraTreesClassifier,
    GradientBoostingClassifier,
    RandomForestClassifier,
)
from sklearn.feature_extraction.text import CountVectorizer, TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, precision_score
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import BernoulliNB, GaussianNB, MultinomialNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

df = pd.read_csv('Dataset/cleaned_spam.csv')
df['transformed_text'] = df['transformed_text'].fillna('')

cv = CountVectorizer()
X_cv = cv.fit_transform(df['transformed_text']).toarray()
y = df['target'].values

X_train_cv, X_test_cv, y_train_cv, y_test_cv = train_test_split(
    X_cv, y, test_size=0.2, random_state=2
)

gnb = GaussianNB()
mnb = MultinomialNB()
bnb = BernoulliNB()

gnb.fit(X_train_cv, y_train_cv)
y_pred1 = gnb.predict(X_test_cv)
print("BoW - GaussianNB Accuracy:", accuracy_score(y_test_cv, y_pred1))
print("BoW - GaussianNB Confusion Matrix:\n", confusion_matrix(y_test_cv, y_pred1))
print("BoW - GaussianNB Precision:", precision_score(y_test_cv, y_pred1))

mnb.fit(X_train_cv, y_train_cv)
y_pred2 = mnb.predict(X_test_cv)
print("\nBoW - MultinomialNB Accuracy:", accuracy_score(y_test_cv, y_pred2))
print("BoW - MultinomialNB Confusion Matrix:\n", confusion_matrix(y_test_cv, y_pred2))
print("BoW - MultinomialNB Precision:", precision_score(y_test_cv, y_pred2))

bnb.fit(X_train_cv, y_train_cv)
y_pred3 = bnb.predict(X_test_cv)
print("\nBoW - BernoulliNB Accuracy:", accuracy_score(y_test_cv, y_pred3))
print("BoW - BernoulliNB Confusion Matrix:\n", confusion_matrix(y_test_cv, y_pred3))
print("BoW - BernoulliNB Precision:", precision_score(y_test_cv, y_pred3))

tfidf = TfidfVectorizer(max_features=3000)
X = tfidf.fit_transform(df['transformed_text']).toarray()

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=2
)

gnb_tfidf = GaussianNB()
mnb_tfidf = MultinomialNB()
bnb_tfidf = BernoulliNB()

gnb_tfidf.fit(X_train, y_train)
y_pred_gnb = gnb_tfidf.predict(X_test)
print("\nTF-IDF - GaussianNB Accuracy:", accuracy_score(y_test, y_pred_gnb))
print("TF-IDF - GaussianNB Confusion Matrix:\n", confusion_matrix(y_test, y_pred_gnb))
print("TF-IDF - GaussianNB Precision:", precision_score(y_test, y_pred_gnb))

mnb_tfidf.fit(X_train, y_train)
y_pred_mnb = mnb_tfidf.predict(X_test)
print("\nTF-IDF - MultinomialNB Accuracy:", accuracy_score(y_test, y_pred_mnb))
print("TF-IDF - MultinomialNB Confusion Matrix:\n", confusion_matrix(y_test, y_pred_mnb))
print("TF-IDF - MultinomialNB Precision:", precision_score(y_test, y_pred_mnb))

bnb_tfidf.fit(X_train, y_train)
y_pred_bnb = bnb_tfidf.predict(X_test)
print("\nTF-IDF - BernoulliNB Accuracy:", accuracy_score(y_test, y_pred_bnb))
print("TF-IDF - BernoulliNB Confusion Matrix:\n", confusion_matrix(y_test, y_pred_bnb))
print("TF-IDF - BernoulliNB Precision:", precision_score(y_test, y_pred_bnb))

svc = SVC(kernel='sigmoid', gamma=1.0)
knc = KNeighborsClassifier()
mnb_clf = MultinomialNB()
dtc = DecisionTreeClassifier(max_depth=5)
lrc = LogisticRegression(solver='liblinear', penalty='l1')
rfc = RandomForestClassifier(n_estimators=50, random_state=2)
abc = AdaBoostClassifier(n_estimators=50, random_state=2)
bc = BaggingClassifier(n_estimators=50, random_state=2)
etc = ExtraTreesClassifier(n_estimators=50, random_state=2)
gbdt = GradientBoostingClassifier(n_estimators=50, random_state=2)

clfs = {
    'SVC': svc,
    'KN': knc,
    'NB': mnb_clf,
    'DT': dtc,
    'LR': lrc,
    'RF': rfc,
    'AdaBoost': abc,
    'BgC': bc,
    'ETC': etc,
    'GBDT': gbdt,
}


def train_classifier(clf, X_train, y_train, X_test, y_test):
    clf.fit(X_train, y_train)
    y_pred = clf.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    precision = precision_score(y_test, y_pred)
    return accuracy, precision


accuracy_scores = []
precision_scores = []

for name, clf in clfs.items():
    current_accuracy, current_precision = train_classifier(
        clf, X_train, y_train, X_test, y_test
    )
    accuracy_scores.append(current_accuracy)
    precision_scores.append(current_precision)

performance_df = pd.DataFrame({
    'Algorithm': clfs.keys(),
    'Accuracy': accuracy_scores,
    'Precision': precision_scores,
}).sort_values('Precision', ascending=False)

print("\nModel Comparison (Sorted by Precision):\n", performance_df)

performance_melted = pd.melt(
    performance_df,
    id_vars="Algorithm",
    value_vars=['Accuracy', 'Precision'],
    var_name='Metric',
    value_name='Score',
)

plt.figure(figsize=(12, 6))
ax = sns.barplot(x='Algorithm', y='Score', hue='Metric', data=performance_melted)
plt.xticks(rotation='vertical')
plt.ylim(0.5, 1.05)
plt.tight_layout()
plt.show()
pickle.dump(tfidf, open('models/vectorizer.pkl', 'wb'))
pickle.dump(mnb_tfidf, open('models/model.pkl', 'wb'))