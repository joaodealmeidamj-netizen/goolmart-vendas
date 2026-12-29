import { ScrollView, Text, View } from "react-native";

import { DELIVERY_FEE, FREE_DELIVERY_FROM } from "@/lib/cart";
import { readable } from "@/lib/layout";
import { formatMoney } from "@/lib/money";
import { space } from "@/lib/theme";

const questions = [
  ["Quanto custa a entrega?", `${formatMoney(DELIVERY_FEE)}. É grátis em compras a partir de ${formatMoney(FREE_DELIVERY_FROM)}.`],
  ["Onde vejo a minha encomenda?", "No Perfil, em Entregas."],
  ["Como bloqueio a app?", "No Perfil, ligue Bloquear app. É usado o código do próprio telemóvel."],
] as const;

export default function HelpScreen() {
  return (
    <ScrollView className="bg-background" contentContainerStyle={[readable, { padding: space.margin, gap: space.margin }]}>
      {questions.map(([question, answer]) => (
        <View key={question} className="gap-inline">
          <Text className="text-[17px] font-bold text-foreground">{question}</Text>
          <Text className="text-[15px] leading-[22px] text-muted-foreground">{answer}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
