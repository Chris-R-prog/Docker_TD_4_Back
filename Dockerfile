#IMAGE NODE BASE SUR ALPINE
FROM node:22-alpine 

#REPERTOIRE DE TRAVAIL A L'INTERIEUR DE CONTENEUR
WORKDIR /app

#CONFIG PRISMA
RUN apk add --no-cache openssl 

#COPY DES DEPENDANCES ET SCHEMA PRISMA
COPY package*.json ./
COPY prisma ./prisma

#installe exactement le package-lock.json
RUN npm ci

ARG PRISMA_SCHEMA=prisma/schema.prisma

RUN npx prisma generate --schema "$PRISMA_SCHEMA"

#COPIE DU CODE
COPY . .

#DOCUMENTE LE PORT EXPRESS
EXPOSE 4000

#LANCE LE START DU PACKAGE JSON
CMD ["npm", "start"]