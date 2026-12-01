def main():
    age = int(input("Entrez votre âge: "))
       
    if age < 15:
        print("Vous n'avez pas l'âge pour acheter ce produit")
        return
    elif age < 20:
        print("Vous avez autorisation de passer à l'achat mais avec un accompagnateur")
    else:
        print("Vous avez l'âge pour acheter ce produit")

    Livreur = input("Souhaitez-vous un livreur ? (oui/non): ")

    if Livreur.lower() == "oui":
        print("Appuyer sur le bouton pour choisir votre livreur")
    elif Livreur.lower() == "non":
        print("Bonne journée")
    else:
        print("veuillez répondre par oui ou non")

    Autre = input("Souhaitez-vous voir autre service ? (oui/non): ")
    if Autre.lower() == "oui":
        print("Bien Venu et fait votre choix")
    elif Autre.lower() == "non":
        print("Merci et Bonne Jounée")
    else:
        print("veuillez répondre par oui ou non")

main()