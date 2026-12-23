Feature: Liverpool product discovery and shopping
  As a Liverpool shopper
  I want to find products and navigate the store
  So that I can compare items and add a product to my bag

  @smoke @positive
  Scenario: Search for laptops and filter by brand
    Given the shopper opens the Liverpool home page
    When the shopper searches for "laptop"
    And the shopper filters results by brand "ACER"
    Then the results heading should be "Laptop"
    And the filtered product list should contain results

  @positive
  Scenario: Read and validate all products on the first results page
    Given the shopper opens the Liverpool home page
    When the shopper searches for "laptop"
    Then all first-page product titles and prices should be valid

  @positive
  Scenario: Open the third product and add it to the bag
    Given the shopper opens the Liverpool home page
    When the shopper searches for "laptop"
    And the shopper opens the third product in the results
    Then the product detail should match the selected result
    When the shopper adds the product to the bag
    Then the bag counter should increase by one

  @positive
  Scenario: Navigate to a store department from the categories menu
    Given the shopper opens the Liverpool home page
    When the shopper navigates to department "Electrónica"
    Then the department URL should include "cat5150041" and its heading should be "Electrónica"
