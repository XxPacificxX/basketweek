import { Linking } from 'react-native';
import { INGREDIENTS } from '@shared/data/ingredients';
import { listText } from '@shared/lib/recipes';
import { Button, Page, T } from '@/components/ui';

const all = Object.values(INGREDIENTS);
const official = all.filter((item) => item.priceSource === 'bls');

export default function About() {
  return (
    <Page>
      <T kind="heading">Calories</T>
      <T>
        Each recipe adds up the calories in its ingredients, using food data from USDA FoodData Central. Oat milk is the
        one exception and uses a typical label value. Brands, sizes and cooking change the real figure, so treat every
        number as an estimate.
      </T>
      <Button
        label="USDA FoodData Central"
        accessibilityRole="link"
        onPress={() => Linking.openURL('https://fdc.nal.usda.gov/')}
      />
      <T>
        You choose your own target. Basketweek does not suggest one, and it never suggests a day below 1,200 calories.
        Calorie plans are for adults 18 and over. They are not suitable in pregnancy or for anyone with an eating
        disorder. Talk to a doctor or dietitian if you have a health condition or want to eat less than 1,500 calories a
        day.
      </T>
      <T kind="heading">Food log</T>
      <T>
        Scanned foods use the calories printed on US labels, as food companies reported them to USDA by October 2026.
        The list has about 430,000 products. Some are missing or out of date, so check the calories against your
        package. US rules let a food have up to 20 percent more calories than its label says.
      </T>
      <T kind="heading">Prices</T>
      <T>
        {official.length} prices are US averages for November 2026 from the Bureau of Labor Statistics, converted to
        common pack sizes: {listText(official.map((item) => item.name.toLowerCase()))}. The other{' '}
        {all.length - official.length} are our own rough estimates from December 2026. None of them are live prices from
        a store. You can replace any of them with a price you saw, and it stays on your phone.
      </T>
      <Button
        label="Bureau of Labor Statistics prices"
        accessibilityRole="link"
        onPress={() => Linking.openURL('https://www.bls.gov/cpi/factsheets/average-prices.htm')}
      />
      <T>
        Links to stores open a search on that store's website. Basketweek is not connected to or endorsed by those
        stores.
      </T>
      <T kind="heading">Allergens</T>
      <T>
        Recipes list the nine major US food allergens found in their usual ingredients: milk, eggs, fish, crustacean
        shellfish, tree nuts, peanuts, wheat, soybeans and sesame. Products vary and may contain traces, so always read
        the label.
      </T>
      <T kind="heading">Cooking safely</T>
      <T>
        Use a food thermometer. Cook chicken and turkey to 165°F, ground beef to 160°F, and fish and shrimp to 145°F.
      </T>
    </Page>
  );
}
